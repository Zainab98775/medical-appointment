const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/adminMiddleware');

// All routes require authentication and admin role
router.use(authMiddleware, adminMiddleware);

// Statistics
router.get('/stats', adminController.getStats);

// User Management
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.patch('/doctors/:doctorId/approve', adminController.approveDoctor);
router.delete('/users/:id', adminController.deleteUser);

// Security & Audit
router.get('/appointments', adminController.getAllAppointments);
router.get('/appointments/:appointmentId/chat-logs', adminController.getChatLogs);

// Announcements
router.post('/announcements', adminController.createAnnouncement);
router.get('/announcements', adminController.getAnnouncements);

module.exports = router;
