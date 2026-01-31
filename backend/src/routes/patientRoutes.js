
const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const patientController = require("../controllers/patientController");
const { upload } = require("../utils/upload");

// Browse doctors with filters
router.get("/doctors", authMiddleware, patientController.browseDoctors);

// Get doctor detail
router.get("/doctors/:id", authMiddleware, patientController.getDoctor);

// Book appointment
router.post("/appointments", authMiddleware, patientController.createAppointment);

// Get my appointments (optional ?status=upcoming|completed|cancelled)
router.get("/appointments", authMiddleware, patientController.getMyAppointments);

// Cancel appointment
router.patch("/appointments/:id/cancel", authMiddleware, patientController.cancelAppointment);

// Upload medical document (field name 'document')
router.post("/documents", authMiddleware, upload.single("document"), patientController.uploadDocument);

// Download prescription (single)
router.get("/prescriptions/:id/download", authMiddleware, patientController.downloadPrescription);

// List prescriptions for patient (NEW)
router.get("/prescriptions", authMiddleware, patientController.getPrescriptions);

// Leave review
router.post("/reviews", authMiddleware, patientController.leaveReview);

// Chat endpoints (REST fallback)
router.get("/appointments/:appointmentId/messages", authMiddleware, patientController.getChatMessages);
router.post("/messages", authMiddleware, patientController.sendChatMessage);

// Set timezone
router.put("/timezone", authMiddleware, patientController.setTimezone);

// Get available slots for a doctor
router.get("/doctors/:id/slots", authMiddleware, patientController.getDoctorSlots);

module.exports = router;