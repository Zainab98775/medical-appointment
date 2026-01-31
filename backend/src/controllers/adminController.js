const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const ChatMessage = require('../models/ChatMessage');
const Announcement = require('../models/Announcement');
const StaticPage = require('../models/StaticPage');
const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Get system statistics
 */
exports.getStats = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const totalAppointments = await Appointment.countDocuments();

        // Active counts
        const activeUsersCount = await User.countDocuments({ isActive: { $ne: false } });
        const activeDoctorsCount = await User.countDocuments({ role: 'doctor', isActive: { $ne: false } });
        const activePatientsCount = await User.countDocuments({ role: 'patient', isActive: { $ne: false } });

        // Stats for last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentAppointments = await Appointment.countDocuments({
            createdAt: { $gte: sevenDaysAgo }
        });

        const pendingDoctors = await Doctor.countDocuments({ isApproved: false });

        const stats = {
            counts: {
                totalUsers,
                totalPatients,
                totalDoctors,
                totalAppointments,
                activeUsersCount,
                activeDoctorsCount,
                activePatientsCount,
                recentAppointments,
                pendingDoctors,
                suspendedUsers: totalUsers - activeUsersCount
            },
            appointmentStatus: await Appointment.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } }
            ])
        };

        return sendSuccess(res, stats, "Stats retrieved successfully");
    } catch (error) {
        next(error);
    }
};

/**
 * Manage Users (Doctors/Patients)
 */
exports.getAllUsers = async (req, res, next) => {
    try {
        const { role, active } = req.query;
        const query = {};
        if (role) query.role = role;
        if (active !== undefined) query.isActive = active === 'true';

        const users = await User.find(query).sort({ createdAt: -1 });
        return sendSuccess(res, { users }, "Users retrieved successfully");
    } catch (error) {
        next(error);
    }
};

exports.updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(id, { isActive }, { new: true });
        if (!user) return sendError(res, "User not found", 404);

        return sendSuccess(res, { user }, `User ${isActive ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
        next(error);
    }
};

/**
 * Doctor Approval
 */
exports.approveDoctor = async (req, res, next) => {
    try {
        const { doctorId } = req.params;
        const { isApproved } = req.body;

        const doctor = await Doctor.findByIdAndUpdate(doctorId, { isApproved }, { new: true });
        if (!doctor) return sendError(res, "Doctor profile not found", 404);

        return sendSuccess(res, { doctor }, `Doctor ${isApproved ? 'approved' : 'disapproved'} successfully`);
    } catch (error) {
        next(error);
    }
};

/**
 * Chat Logs Audit
 */
exports.getChatLogs = async (req, res, next) => {
    try {
        const { appointmentId } = req.params;
        const messages = await ChatMessage.find({ appointment: appointmentId })
            .populate('sender', 'name role')
            .sort({ createdAt: 1 });

        return sendSuccess(res, { messages }, "Chat logs retrieved");
    } catch (error) {
        next(error);
    }
};

/**
 * Manage Announcements
 */
exports.createAnnouncement = async (req, res, next) => {
    try {
        const { title, content, target } = req.body;
        const announcement = await Announcement.create({
            title,
            content,
            target,
            createdBy: req.user.id
        });

        // Create notifications for target users
        const query = {};
        if (target === 'doctors') query.role = 'doctor';
        if (target === 'patients') query.role = 'patient';
        // if target is 'all', query is empty (matches all)

        const users = await User.find(query).select('_id');

        if (users.length > 0) {
            const notifications = users.map(user => ({
                user: user._id,
                title: `📢 New Broadcast: ${title}`,
                message: content,
                type: 'system_alert',
                relatedId: announcement._id,
                onModel: 'Announcement'
            }));

            await Notification.insertMany(notifications);
        }

        return sendSuccess(res, { announcement }, "Announcement created and notifications sent");
    } catch (error) {
        next(error);
    }
};

exports.getAnnouncements = async (req, res, next) => {
    try {
        const announcements = await Announcement.find().sort({ createdAt: -1 });
        return sendSuccess(res, { announcements }, "Announcements retrieved");
    } catch (error) {
        next(error);
    }
};

/**
 * Manage Appointments (Monitor)
 */
exports.getAllAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find()
            .populate('patient', 'name email')
            .populate({
                path: 'doctor',
                populate: { path: 'user', select: 'name email' }
            })
            .sort({ createdAt: -1 });

        return sendSuccess(res, { appointments }, "Appointments retrieved successfully");
    } catch (error) {
        next(error);
    }
};

/**
 * Delete User Account permanently
 */
exports.deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);

        if (!user) return sendError(res, "User not found", 404);
        if (user.role === 'admin') return sendError(res, "Cannot delete admin account", 403);

        // If user is a doctor, delete their doctor profile too
        if (user.role === 'doctor') {
            await Doctor.findOneAndDelete({ user: id });
        }

        await User.findByIdAndDelete(id);

        return sendSuccess(res, null, "User account deleted permanently");
    } catch (error) {
        next(error);
    }
};
