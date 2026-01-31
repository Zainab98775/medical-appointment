const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Review = require("../models/Review");
const Prescription = require("../models/Prescription");
const ChatMessage = require("../models/ChatMessage");
const { sendSuccess, sendError } = require("../utils/response");
const path = require("path");
const PDFDocument = require("pdfkit");

// Normalize any day format to: Sun, Mon, Tue, Wed, Thu, Fri, Sat
const normalizeDay = (day) => {
  if (!day) return null;
  const map = {
    sunday: "Sun",
    sun: "Sun",
    monday: "Mon",
    mon: "Mon",
    tuesday: "Tue",
    tue: "Tue",
    tues: "Tue",
    wednesday: "Wed",
    wed: "Wed",
    thursday: "Thu",
    thu: "Thu",
    thurs: "Thu",
    friday: "Fri",
    fri: "Fri",
    saturday: "Sat",
    sat: "Sat",
  };

  return map[String(day).toLowerCase()];
};

/* =========================
   Browse doctors with filters
   Query params: specialization, location, day, minRating, q, page, limit
 ========================= */
const browseDoctors = async (req, res, next) => {
  try {
    const {
      specialization,
      location,
      day,
      minRating,
      q,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { isApproved: true };

    if (specialization) filter.specialization = new RegExp(specialization, "i");
    if (minRating) filter.rating = { $gte: Number(minRating) };

    // aggregation to join users and support filtering by user fields (location/name)
    const pipeline = [{ $match: filter }];

    pipeline.push({
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    });
    pipeline.push({ $unwind: "$user" });

    // Ensure the doctor's user account is active
    pipeline.push({ $match: { "user.isActive": { $ne: false } } });

    if (location) {
      pipeline.push({
        $match: { "user.location": new RegExp(location, "i") },
      });
    }

    if (q) {
      const regex = new RegExp(q, "i");
      pipeline.push({
        $match: {
          $or: [
            { "user.name": regex },
            { specialization: regex },
            { bio: regex },
          ],
        },
      });
    }

    const mongoose = require('mongoose');
    const { ObjectId } = mongoose.Types;

    if (day) {
      const dayName = normalizeDay(day);
      pipeline.push({
        $match: {
          $or: [
            // Handle array format
            { availability: { $elemMatch: { day: dayName } } },
            // Handle object format (database state)
            { [`availability.${dayName}`]: true },
            { [`availability.${dayName}`]: { $exists: true, $ne: false } }
          ]
        },
      });
    }

    pipeline.push({ $skip: (page - 1) * Number(limit) });
    pipeline.push({ $limit: Number(limit) });

    console.log('🔍 Executing aggregation with pipeline:', JSON.stringify(pipeline, null, 2));
    const doctors = await Doctor.aggregate(pipeline);

    return sendSuccess(res, { doctors }, "Doctors fetched");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Get doctor detail
 ========================= */
const getDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findById(id).populate({
      path: "user",
      select: "name email location phone isActive"
    });

    if (!doctor || !doctor.isApproved || (doctor.user && doctor.user.isActive === false)) {
      return sendError(res, "Doctor not available or profile suspended", 404);
    }

    return sendSuccess(res, { doctor }, "Doctor fetched");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Create appointment (patient)
   body: { doctorId, date }
 ========================= */
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, startTime, endTime } = req.body;
    if (!doctorId || !date) return sendError(res, "doctorId and date required", 400);

    const appointmentDate = new Date(date);
    if (isNaN(appointmentDate)) return sendError(res, "Invalid date", 400);

    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor) return sendError(res, "Doctor not found", 404);

    // 1. Derive matching day name using UTC (Industry Standard)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const selectedDayName = dayNames[appointmentDate.getUTCDay()];

    // 2. Exact slot verification using normalization
    // This allows "Thu", "Thursday", "Thurs" to all match "Thu"
    const validSlot = (doctor.availability || []).find(slot =>
      normalizeDay(slot.day) === selectedDayName &&
      slot.startTime === startTime &&
      slot.endTime === endTime
    );

    if (!validSlot) {
      return sendError(res, `Doctor has no schedule available on ${selectedDayName} for the selected slot`, 400);
    }

    // 3. Conflict check: Prevent double bookings for the EXACT same slot
    const conflict = await Appointment.findOne({
      doctor: doctor._id,
      date: appointmentDate,
      startTime,
      endTime,
      status: { $in: ["accepted", "pending"] },
    });

    if (conflict) {
      return sendError(res, "This time slot is already booked or has a pending request", 400);
    }

    const appointment = await Appointment.create({
      doctor: doctor._id,
      patient: req.user.id,
      date: appointmentDate,
      startTime,
      endTime,
      status: "pending",
    });

    // Notifications
    const { createNotification } = require("./notificationController");
    try {
      const patientUser = await User.findById(req.user.id);
      const patientName = patientUser?.name || "A patient";

      console.log(`🔔 Creating notification for doctor: ${doctor.user._id}`);
      await createNotification(
        doctor.user._id,
        'appointment_booked',
        'New Appointment Request',
        `${patientName} has requested an appointment on ${appointmentDate.toISOString().split('T')[0]} at ${startTime}`,
        appointment._id,
        'Appointment'
      );
    } catch (notifErr) {
      console.error("Notification failed in createAppointment:", notifErr);
    }

    return sendSuccess(res, { appointment }, "Appointment requested successfully");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Get my appointments (patient)
   optional query: status=upcoming|completed|cancelled
 ========================= */
const getMyAppointments = async (req, res, next) => {
  try {
    const { status } = req.query;
    const mongoose = require('mongoose');
    const filter = { patient: new mongoose.Types.ObjectId(req.user.id) };

    if (status === "upcoming") {
      filter.date = { $gte: new Date() };
    } else if (status === "completed") {
      filter.status = "accepted";
      filter.date = { $lt: new Date() };
    } else if (status === "cancelled") {
      filter.status = "rejected";
    }

    const appointments = await Appointment.find(filter)
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name email location phone" },
        select: "specialization consultationFee",
      })
      .sort({ date: -1 });

    return sendSuccess(res, { appointments }, "Appointments fetched");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Cancel appointment (patient)
   - pending: allowed
   - accepted: allowed only if >24 hours before
 ========================= */
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) return sendError(res, "Appointment not found", 404);
    if (appointment.patient.toString() !== req.user.id)
      return sendError(res, "Not authorized", 403);

    const now = new Date();
    const diffMs = appointment.date - now;
    const diffHours = diffMs / (1000 * 60 * 60);

    if (appointment.status === "pending") {
      appointment.status = "rejected";
      await appointment.save();
      return sendSuccess(res, { appointment }, "Appointment cancelled");
    }

    if (diffHours >= 24) {
      appointment.status = "rejected";
      await appointment.save();
      return sendSuccess(res, { appointment }, "Appointment cancelled (24+ hours)");
    }

    return sendError(res, "Cannot cancel within 24 hours or after acceptance", 400);
  } catch (error) {
    next(error);
  }
};

/* =========================
   Upload medical document (patient)
   single file field name: 'document'
 ========================= */
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return sendError(res, "File required", 400);

    let patient = await Patient.findOne({ user: req.user.id });
    if (!patient) {
      patient = await Patient.create({ user: req.user.id });
    }

    const doc = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
    };

    patient.documents.push(doc);
    await patient.save();

    return sendSuccess(res, { document: doc }, "Document uploaded");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Download prescription (patient)
   GET /prescriptions/:id/download
   Streams a simple PDF generated from prescription.content
 ========================= */
const downloadPrescription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const prescription = await Prescription.findById(id)
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name email" },
      })
      .populate("patient", "name email");

    if (!prescription) return sendError(res, "Prescription not found", 404);

    // ensure user has rights (patient or issuing doctor)
    const isPatient = prescription.patient && (
      (prescription.patient._id?.toString() === req.user.id) ||
      (prescription.patient.toString() === req.user.id)
    );
    const isDoctor = prescription.doctor && prescription.doctor.user && (
      prescription.doctor.user._id.toString() === req.user.id ||
      prescription.doctor.user.toString() === req.user.id
    );

    if (!isPatient && !isDoctor) {
      return sendError(res, "Not authorized", 403);
    }

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    res.setHeader(
      "Content-disposition",
      `attachment; filename=prescription-${prescription._id}.pdf`
    );
    res.setHeader("Content-type", "application/pdf");

    doc.fontSize(20).text("Prescription", { align: "center" });
    doc.moveDown();

    const doctorName =
      prescription.doctor && prescription.doctor.user
        ? prescription.doctor.user.name
        : "Doctor";

    doc.fontSize(12).text(`Doctor: ${doctorName}`);
    doc.text(`Date: ${prescription.createdAt.toISOString()}`);
    doc.moveDown();
    doc.fontSize(12).text(prescription.content || "");

    doc.end();
    doc.pipe(res);
  } catch (error) {
    next(error);
  }
};

/* =========================
   Leave review / rating
   body: { doctorId, appointmentId?, rating, comment }
 ========================= */
const leaveReview = async (req, res, next) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;
    if (!doctorId || !rating) return sendError(res, "doctorId and rating required", 400);

    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor) return sendError(res, "Doctor not found", 404);

    const review = await Review.create({
      doctor: doctor._id,
      patient: req.user.id,
      appointment: appointmentId || null,
      rating: Number(rating),
      comment: comment || "",
    });

    // recalc average rating
    const agg = await Review.aggregate([
      { $match: { doctor: doctor._id } },
      { $group: { _id: "$doctor", avg: { $avg: "$rating" } } },
    ]);
    const avg = agg.length ? agg[0].avg : 0;
    doctor.rating = avg;
    await doctor.save();

    // Send notification to doctor about new review
    const { createNotification } = require("./notificationController");
    try {
      const patientUser = await User.findById(req.user.id);
      const patientName = patientUser?.name || "A patient";
      const stars = '⭐'.repeat(Math.floor(rating));

      await createNotification(
        doctor.user._id,
        'system_alert',
        'New Review Received',
        `${patientName} rated you ${stars} (${rating}/5)${comment ? ': "' + comment.substring(0, 50) + (comment.length > 50 ? '..."' : '"') : ''}`,
        review._id,
        'Review'
      );
      console.log(`🔔 Notification sent to doctor ${doctor.user.name} about new review from ${patientName}`);
    } catch (notifErr) {
      console.error("Review notification failed:", notifErr);
    }

    return sendSuccess(res, { review }, "Review saved");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Chat messages (REST fallback)
 ========================= */
const getChatMessages = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const appointment = await Appointment.findById(appointmentId).populate({
      path: "doctor",
      populate: { path: "user", select: "_id" },
    });

    if (!appointment) return sendError(res, "Appointment not found", 404);

    const isParticipant =
      appointment.patient.toString() === req.user.id ||
      (appointment.doctor && appointment.doctor.user && appointment.doctor.user._id.toString() === req.user.id);

    if (!isParticipant) return sendError(res, "Not authorized", 403);

    const messages = await ChatMessage.find({ appointment: appointmentId })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    return sendSuccess(res, { messages }, "Messages fetched");
  } catch (error) {
    next(error);
  }
};

const sendChatMessage = async (req, res, next) => {
  try {
    const { appointmentId, message } = req.body;
    if (!appointmentId || !message) return sendError(res, "appointmentId & message required", 400);

    const appointment = await Appointment.findById(appointmentId).populate({
      path: "doctor",
      populate: { path: "user", select: "_id" },
    });

    if (!appointment) return sendError(res, "Appointment not found", 404);

    const isParticipant =
      appointment.patient.toString() === req.user.id ||
      (appointment.doctor && appointment.doctor.user && appointment.doctor.user._id.toString() === req.user.id);

    if (!isParticipant) return sendError(res, "Not authorized", 403);

    const chat = await ChatMessage.create({
      appointment: appointmentId,
      sender: req.user.id,
      message,
    });

    return sendSuccess(res, { chat }, "Message sent");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Get available slots for a doctor on a specific date
   GET /patient/doctors/:id/slots?date=YYYY-MM-DD
 ========================= */
const getDoctorSlots = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) return sendError(res, "Date required", 400);

    const doctor = await Doctor.findById(id).populate('user');
    if (!doctor || !doctor.isApproved || (doctor.user && doctor.user.isActive === false)) {
      return sendError(res, "Doctor not available", 404);
    }

    const requestedDate = new Date(date);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayName = dayNames[requestedDate.getUTCDay()];

    // 1. Filter availability slots by normalized day name
    const slots = (doctor.availability || [])
      .filter(slot => normalizeDay(slot.day) === dayName)
      .map(slot => ({
        startTime: slot.startTime,
        endTime: slot.endTime,
        day: dayName,
        _id: slot._id
      }));

    const isAvailable = slots.length > 0;

    return sendSuccess(res, {
      slots,
      available: isAvailable,
      date,
      dayName
    }, isAvailable ? "Available slots fetched" : "Doctor not available");
  } catch (error) {
    next(error);
  }
};

/* =========================
   Set preferred timezone
 ========================= */
const setTimezone = async (req, res, next) => {
  try {
    const { timezone } = req.body;
    if (!timezone) return sendError(res, "timezone required", 400);

    let patient = await Patient.findOne({ user: req.user.id });
    if (!patient) {
      patient = await Patient.create({ user: req.user.id, preferredTimezone: timezone });
    } else {
      patient.preferredTimezone = timezone;
      await patient.save();
    }
    return sendSuccess(res, { patient }, "Timezone updated");
  } catch (error) {
    next(error);
  }
};

const getPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user.id })
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name email" },
      })
      .sort({ createdAt: -1 });

    return sendSuccess(res, { prescriptions }, "Prescriptions fetched");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  browseDoctors,
  getDoctor,
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  uploadDocument,
  downloadPrescription,
  leaveReview,
  getChatMessages,
  sendChatMessage,
  setTimezone,
  getPrescriptions,
  getDoctorSlots,
  normalizeDay,
};
