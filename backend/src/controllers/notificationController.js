const Notification = require("../models/Notification");
const { sendSuccess, sendError } = require("../utils/response");

/* =========================
   CREATE NOTIFICATION
========================= */
const createNotification = async (userId, type, title, message, relatedId = null, relatedModel = null) => {
    try {
        const notification = await Notification.create({
            user: userId,
            type,
            title,
            message,
            relatedId,
            relatedModel,
        });
        return notification;
    } catch (error) {
        console.error("Notification creation error:", error);
        return null;
    }
};

/* =========================
   GET USER NOTIFICATIONS
========================= */
const getNotifications = async (req, res, next) => {
    try {
        const { unreadOnly } = req.query;
        const filter = { user: req.user.id };

        if (unreadOnly === 'true') {
            filter.read = false;
        }

        console.log(`🔔 Fetching notifications for user: ${req.user.id} (unreadOnly: ${unreadOnly})`);

        const notifications = await Notification.find(filter)
            .sort({ createdAt: -1 })
            .limit(50);

        // Exclude 'new_message' from general unread count to avoid double-counting with Chat badge
        const unreadCount = await Notification.countDocuments({
            user: req.user.id,
            read: false,
            type: { $ne: 'new_message' }
        });

        if (unreadCount > 0) {
            const unreadIds = await Notification.find({ user: req.user.id, read: false, type: { $ne: 'new_message' } }, '_id');
            console.log(`   Found ${unreadCount} unread general notifications. IDs:`, unreadIds.map(n => n._id));
        } else {
            console.log(`   No unread general notifications for user ${req.user.id}`);
        }

        return sendSuccess(res, { notifications, unreadCount }, "Notifications fetched");
    } catch (error) {
        next(error);
    }
};

/* =========================
   MARK NOTIFICATION AS READ
========================= */
const markAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;
        const mongoose = require('mongoose');

        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.log(`❌ Invalid notification ID format: ${id}`);
            return sendError(res, "Invalid notification ID", 400);
        }

        console.log(`📖 Mark as read request for notification: ${id} by user: ${req.user.id}`);

        const notification = await Notification.findById(id);
        if (!notification) {
            console.log(`❌ Notification ${id} not found in database`);
            return sendError(res, "Notification not found", 404);
        }

        const userId = req.user.id.toString();
        const notifUserId = notification.user.toString();

        if (notifUserId !== userId) {
            console.log(`❌ Authorization Failure: Notification ${id} belongs to user ${notifUserId}, but request from user ${userId}`);
            return sendError(res, "Not authorized", 403);
        }

        console.log(`   Current read status: ${notification.read}`);
        notification.read = true;
        notification.readAt = new Date();
        await notification.save();
        console.log(`✅ Notification ${id} marked as read successfully`);

        return sendSuccess(res, { notification }, "Notification marked as read");
    } catch (error) {
        console.error(`❌ Error marking notification as read:`, error);
        next(error);
    }
};

/* =========================
   MARK ALL AS READ
========================= */
const markAllAsRead = async (req, res, next) => {
    try {
        const mongoose = require('mongoose');
        const userIdStr = req.user.id.toString();

        console.log(`📖 Mark all as read request by user: ${userIdStr}`);

        // Build a robust filter using explicit ObjectId
        const filter = {
            user: new mongoose.Types.ObjectId(userIdStr),
            read: false
        };

        const result = await Notification.updateMany(
            filter,
            { $set: { read: true, readAt: new Date() } }
        );

        console.log(`✅ Mark all as read complete. Modified ${result.modifiedCount || result.nModified || 0} notifications for user ${userIdStr}`);

        return sendSuccess(res, {}, "All notifications marked as read");
    } catch (error) {
        console.error(`❌ Error in markAllAsRead:`, error);
        next(error);
    }
};

/* =========================
   SEND EMAIL/SMS NOTIFICATION (PLACEHOLDER)
   TODO: Integrate with SendGrid/Twilio
========================= */
const sendEmailNotification = async (email, subject, message) => {
    // Placeholder for email service integration
    console.log(`[EMAIL] To: ${email}, Subject: ${subject}, Message: ${message}`);
    // TODO: Implement SendGrid or similar service
    return true;
};

const sendSMSNotification = async (phone, message) => {
    // Placeholder for SMS service integration
    console.log(`[SMS] To: ${phone}, Message: ${message}`);
    // TODO: Implement Twilio or similar service
    return true;
};

module.exports = {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
    sendEmailNotification,
    sendSMSNotification,
};
