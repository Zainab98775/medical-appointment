const express = require("express");
const router = express.Router();
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

// 👇 CONTROLLER FUNCTIONS
const {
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
} = require("../controllers/doctorController");

const { upload } = require("../utils/upload");

// ================= DOCTOR SELF ROUTES =================

// Get logged-in doctor profile
router.get("/me", authMiddleware, getMyProfile);

// Update logged-in doctor profile
router.put("/me", authMiddleware, updateMyProfile);

// Get availability
router.get("/availability", authMiddleware, getAvailability);

// Update availability
router.put("/availability", authMiddleware, updateAvailability);

// Get all appointments for logged-in doctor
router.get("/appointments", authMiddleware, getAppointments);

// Accept / Reject single appointment
router.patch("/appointments/:id", authMiddleware, updateAppointment);

// Save prescription
router.post("/prescription", authMiddleware, savePrescription);

// Upload photo
router.post("/photo", authMiddleware, upload.single("photo"), uploadPhoto);

// Upload resource for patient
router.post("/resources", authMiddleware, upload.single("resource"), uploadResource);

// Get patient history
router.get("/patients/:patientId/history", authMiddleware, getPatientHistory);

// Mark appointment as completed
router.patch("/appointments/:id/complete", authMiddleware, markAppointmentComplete);

// Mark appointment as no-show
router.patch("/appointments/:id/no-show", authMiddleware, markAppointmentNoShow);

// Get my reviews
router.get("/reviews", authMiddleware, require("../controllers/doctorController").getReviews);

// ================= CHAT ROUTES =================

// Get chat messages for an appointment
router.get("/appointments/:appointmentId/messages", authMiddleware, require("../controllers/doctorController").getChatMessages);

// Send chat message (REST fallback)
router.post("/messages", authMiddleware, require("../controllers/doctorController").sendChatMessage);

// ================= ADMIN ROUTES =================

// Admin approves doctor
// router.put("/approve/:id", authMiddleware, adminMiddleware, approveDoctor);

module.exports = router;

