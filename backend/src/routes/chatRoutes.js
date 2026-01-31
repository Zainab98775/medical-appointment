const express = require('express');
const router = express.Router();
const { upload } = require('../utils/upload');
const ChatMessage = require('../models/ChatMessage');
const Appointment = require('../models/Appointment');
const { authMiddleware } = require('../middleware/authMiddleware');

// Upload document for chat
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const { appointmentId, senderId } = req.body;

        const chatMessage = await ChatMessage.create({
            appointment: appointmentId,
            sender: senderId,
            message: req.file.originalname,
            messageType: 'document',
            metadata: {
                fileUrl: `/uploads/${req.file.filename}`,
                fileName: req.file.originalname,
                fileType: req.file.mimetype,
                fileSize: req.file.size
            }
        });

        res.json({ success: true, message: chatMessage });
    } catch (error) {
        console.error('Error uploading chat document:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/**
 * Get total unread message count for a user
 */
router.get('/unread-count', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        console.log(`💬 Fetching unread chat count for user: ${userId}`);

        const doctorId = await getDoctorId(userId);
        // Find all appointments involving this user
        const appointments = await Appointment.find({
            $or: [{ patient: userId }, { doctor: doctorId }]
        });

        const appointmentIds = appointments.map(a => a._id);
        console.log(`   Found ${appointmentIds.length} appointments for this user`);

        const unreadCount = await ChatMessage.countDocuments({
            appointment: { $in: appointmentIds },
            sender: { $ne: userId },
            read: false
        });
        console.log(`   Unread message count: ${unreadCount}`);

        res.json({ success: true, count: unreadCount });
    } catch (error) {
        console.error('Error getting unread count:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/**
 * Mark all messages in an appointment as read for the current user
 */
router.patch('/mark-as-read/:appointmentId', authMiddleware, async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const userId = req.user.id;
        console.log(`📖 Marking messages as read for appointment: ${appointmentId}, user: ${userId}`);

        const result = await ChatMessage.updateMany(
            { appointment: appointmentId, sender: { $ne: userId }, read: false },
            { $set: { read: true } }
        );
        console.log(`   Updated ${result.modifiedCount || result.nModified || 'some'} messages to read`);

        // Also mark related notifications as read
        const Notification = require('../models/Notification');
        const notifResult = await Notification.updateMany(
            { user: userId, relatedId: appointmentId, type: 'new_message', read: false },
            { $set: { read: true, readAt: new Date() } }
        );
        if (notifResult.modifiedCount > 0) {
            console.log(`   Also marked ${notifResult.modifiedCount} chat notifications as read`);
        }

        res.json({ success: true, message: 'Messages marked as read' });
    } catch (error) {
        console.error('Error marking messages as read:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Helper to find Doctor ID from User ID
async function getDoctorId(userId) {
    const Doctor = require('../models/Doctor');
    const doctor = await Doctor.findOne({ user: userId });
    return doctor ? doctor._id : null;
}

module.exports = router;
