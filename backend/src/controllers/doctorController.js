const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const { sendSuccess, sendError } = require("../utils/response");

/* =========================
   GET LOGGED-IN DOCTOR PROFILE
========================= */
const getMyProfile = async (req, res, next) => {
  try {
    let doctor = await Doctor.findOne({ user: req.user.id }).populate(
      "user",
      "name email phone"
    );

    if (!doctor) {
      doctor = await Doctor.create({
        user: req.user.id,
        specialization: "General", // Use a default since it's required
        experience: 0,
        consultationFee: 0,
        availability: [],
      });
      await doctor.populate("user", "name email phone");
    }

    return sendSuccess(res, { doctor }, "Doctor profile fetched");
  } catch (error) {
    next(error);
  }
};


/* =========================
   CREATE / UPDATE DOCTOR PROFILE
========================= */
const updateMyProfile = async (req, res, next) => {
  try {
    const { name, specialization, experience, fee, availability, bio, location, photo } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return sendError(res, "User not found", 404);

    if (name) {
      user.name = name;
      try {
        await user.save();
      } catch (err) {
        console.error("User save error:", err);
        return sendError(res, err.message || "Failed to update user details", 400);
      }
    }

    let doctor = await Doctor.findOne({ user: req.user.id });

    if (!doctor) {
      doctor = await Doctor.create({
        user: req.user.id,
        specialization: specialization || "General",
        experience: experience || 0,
        consultationFee: fee || 0,
        availability: availability || [],
        bio: bio || "",
        location: location || "",
        photo: photo || "",
      });
    } else {
      if (specialization !== undefined) doctor.specialization = specialization || doctor.specialization;
      if (experience !== undefined) doctor.experience = experience ?? doctor.experience;
      if (fee !== undefined) doctor.consultationFee = fee ?? doctor.consultationFee;
      if (availability !== undefined && Array.isArray(availability)) {
        doctor.availability = availability.filter(slot =>
          slot && typeof slot === 'object' && slot.day && slot.startTime && slot.endTime
        );
      }
      if (bio !== undefined) doctor.bio = bio;
      if (location !== undefined) doctor.location = location;
      if (photo !== undefined) doctor.photo = photo;

      try {
        await doctor.save();
      } catch (err) {
        console.error("Doctor save error:", err);
        return sendError(res, err.message || "Failed to update doctor profile", 400);
      }
    }

    // Populate user data before sending response
    await doctor.populate('user', 'name email phone');

    return sendSuccess(res, { doctor }, "Profile updated successfully");
  } catch (error) {
    console.error("Update profile global error:", error);
    next(error);
  }
};



/* =========================
   GET AVAILABILITY
========================= */
const getAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);
    return sendSuccess(res, { availability: doctor.availability });
  } catch (error) {
    next(error);
  }
};

/* =========================
   UPDATE AVAILABILITY
========================= */
const updateAvailability = async (req, res, next) => {
  try {
    const availability = req.body;
    if (!Array.isArray(availability))
      return sendError(res, "Invalid availability format (must be an array)", 400);

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);

    // Sanitize availability: Ensure each slot is an object with all required fields
    if (availability && Array.isArray(availability)) {
      doctor.availability = availability.filter(slot =>
        slot &&
        typeof slot === 'object' &&
        slot.day &&
        slot.startTime &&
        slot.endTime
      );
    }

    await doctor.save();

    return sendSuccess(res, { availability: doctor.availability });
  } catch (error) {
    next(error);
  }
};

/* =========================
   GET DOCTOR APPOINTMENTS
========================= */
const getAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);

    const appointments = await Appointment.find({ doctor: doctor._id }).populate(
      "patient",
      "name email"
    );

    return sendSuccess(res, { appointments }, "Appointments fetched");
  } catch (error) {
    next(error);
  }
};

/* =========================
   ACCEPT / REJECT APPOINTMENT
========================= */
const updateAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) return sendError(res, "Appointment not found", 404);

    appointment.status = status;
    await appointment.save();

    // Populate patient info for the frontend
    await appointment.populate("patient", "name email");

    // Trigger Notifications
    const { createNotification } = require("./notificationController");
    try {
      const doctorUser = await User.findById(req.user.id);
      const doctorName = doctorUser?.name || "The doctor";

      console.log('🔔 Creating notification for patient after appointment update');
      console.log('   Patient ID:', appointment.patient);
      console.log('   Doctor Name:', doctorName);
      console.log('   Status:', status);

      const type = status === 'accepted' ? 'appointment_confirmed' : 'appointment_rejected';
      const title = status === 'accepted' ? 'Appointment Confirmed' : 'Appointment Rejected';
      const message = status === 'accepted'
        ? `Dr. ${doctorName} has accepted your appointment request for ${appointment.date.toISOString().split('T')[0]}`
        : `Dr. ${doctorName} has rejected your appointment request for ${appointment.date.toISOString().split('T')[0]}`;

      console.log('   Notification type:', type);
      console.log('   Notification title:', title);
      console.log('   Notification message:', message);

      const createdNotif = await createNotification(
        appointment.patient, // patient is ObjectId, not populated object
        type,
        title,
        message,
        appointment._id,
        'Appointment'
      );

      if (createdNotif) {
        console.log('✅ Notification created successfully:', createdNotif._id);
      } else {
        console.error('❌ Notification creation returned null');
      }
    } catch (notifErr) {
      console.error("❌ Doctor appointment notification failed:", notifErr);
    }

    return sendSuccess(res, { appointment }, "Appointment updated");
  } catch (error) {
    next(error);
  }
};

/* =========================
   SAVE PRESCRIPTION
========================= */
const savePrescription = async (req, res, next) => {
  try {
    const { content, appointmentId } = req.body;
    if (!content) return sendError(res, "Prescription content required", 400);

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);

    let patientId = null;
    if (appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (appointment) {
        patientId = appointment.patient;
      }
    }

    const prescription = await Prescription.create({
      doctor: doctor._id,
      patient: patientId,
      appointment: appointmentId || null,
      content,
    });

    return sendSuccess(res, { prescription }, "Prescription saved");
  } catch (error) {
    next(error);
  }
};


/* =========================
   ADMIN: APPROVE DOCTOR
========================= */
const approveDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approve } = req.body;

    const doctor = await Doctor.findById(id);
    if (!doctor) return sendError(res, "Doctor not found", 404);

    doctor.isApproved = !!approve;
    await doctor.save();

    return sendSuccess(res, { doctor }, "Approval status updated");
  } catch (error) {
    next(error);
  }
};

/* =========================
   UPLOAD PHOTO
========================= */
const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) return sendError(res, "Photo file required", 400);

    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);

    doctor.photo = `/uploads/${req.file.filename}`;
    await doctor.save();

    return sendSuccess(res, { photo: doctor.photo }, "Photo uploaded");
  } catch (error) {
    next(error);
  }
};

/* =========================
   UPLOAD RESOURCE FOR PATIENT
========================= */
const uploadResource = async (req, res, next) => {
  try {
    if (!req.file) return sendError(res, "File required", 400);
    const { patientId, appointmentId } = req.body;

    const resource = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      patientId,
      appointmentId,
      uploadedAt: new Date(),
    };

    return sendSuccess(res, { resource }, "Resource uploaded");
  } catch (error) {
    next(error);
  }
};

/* =========================
   GET PATIENT HISTORY
========================= */
const getPatientHistory = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const appointments = await Appointment.find({ patient: patientId })
      .populate('doctor', 'specialization')
      .populate('patient', 'name email')
      .sort({ date: -1 });

    const prescriptions = await Prescription.find({ patient: patientId })
      .populate('doctor', 'specialization')
      .sort({ createdAt: -1 });

    return sendSuccess(res, { appointments, prescriptions }, "Patient history fetched");
  } catch (error) {
    next(error);
  }
};

/* =========================
   MARK APPOINTMENT AS COMPLETED
========================= */
const markAppointmentComplete = async (req, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) return sendError(res, "Appointment not found", 404);

    appointment.status = "completed";
    await appointment.save();

    return sendSuccess(res, { appointment }, "Appointment marked as completed");
  } catch (error) {
    next(error);
  }
};

/* =========================
   MARK APPOINTMENT AS NO-SHOW
========================= */
const markAppointmentNoShow = async (req, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) return sendError(res, "Appointment not found", 404);

    appointment.status = "no-show";
    await appointment.save();

    return sendSuccess(res, { appointment }, "Appointment marked as no-show");
  } catch (error) {
    next(error);
  }
};

// =========================
//    GET CHAT MESSAGES (DOCTOR)
// =========================
const getChatMessages = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const Appointment = require("../models/Appointment");
    const ChatMessage = require("../models/ChatMessage");

    const appointment = await Appointment.findById(appointmentId).populate({
      path: "doctor",
      populate: { path: "user", select: "_id" },
    });

    if (!appointment) return sendError(res, "Appointment not found", 404);

    // Check if the logged-in doctor is the appointment's doctor
    const isDoctorForAppointment =
      appointment.doctor &&
      appointment.doctor.user &&
      appointment.doctor.user._id.toString() === req.user.id;

    if (!isDoctorForAppointment) return sendError(res, "Not authorized", 403);

    const messages = await ChatMessage.find({ appointment: appointmentId })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    return sendSuccess(res, { messages }, "Messages fetched");
  } catch (error) {
    next(error);
  }
};

// =========================
//    SEND CHAT MESSAGE (DOCTOR)
// =========================
const sendChatMessage = async (req, res, next) => {
  try {
    const { appointmentId, message } = req.body;
    if (!appointmentId || !message)
      return sendError(res, "appointmentId & message required", 400);

    const Appointment = require("../models/Appointment");
    const ChatMessage = require("../models/ChatMessage");

    const appointment = await Appointment.findById(appointmentId).populate({
      path: "doctor",
      populate: { path: "user", select: "_id" },
    });

    if (!appointment) return sendError(res, "Appointment not found", 404);

    // Check if the logged-in doctor is the appointment's doctor
    const isDoctorForAppointment =
      appointment.doctor &&
      appointment.doctor.user &&
      appointment.doctor.user._id.toString() === req.user.id;

    if (!isDoctorForAppointment) return sendError(res, "Not authorized", 403);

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


// =========================
//    GET DOCTOR REVIEWS
// =========================
const getReviews = async (req, res, next) => {
  try {
    const Review = require("../models/Review");
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) return sendError(res, "Doctor not found", 404);

    const reviews = await Review.find({ doctor: doctor._id })
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    return sendSuccess(res, { reviews }, "Reviews fetched");
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getMyProfile,
  updateMyProfile,
  getAvailability,
  updateAvailability,
  getAppointments,
  updateAppointment,
  savePrescription,
  approveDoctor,
  uploadPhoto,
  uploadResource,
  getPatientHistory,
  markAppointmentComplete,
  markAppointmentNoShow,
  getChatMessages,
  sendChatMessage,
  getReviews,
};
