const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
    getNotifications,
    markAsRead,
    markAllAsRead,
} = require('../controllers/notificationController');

// Get user notifications
router.get('/', authMiddleware, getNotifications);

// Mark notification as read
router.patch('/:id/read', authMiddleware, markAsRead);

// Mark all as read
router.patch('/read-all', authMiddleware, markAllAsRead);

module.exports = router;
