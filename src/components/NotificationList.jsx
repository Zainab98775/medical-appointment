import React, { useEffect, useState } from 'react';
import { notificationAPI } from '../services/api';
import { toast } from 'react-hot-toast';

const NotificationList = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await notificationAPI.getNotifications();
            // Filter out 'new_message' type as requested
            const allNotifs = res.data?.notifications || [];
            setNotifications(allNotifs.filter(n => n.type !== 'new_message'));
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markRead = async (id) => {
        try {
            const notif = notifications.find(n => n._id === id);
            if (notif && notif.read) return; // Already read

            await notificationAPI.markAsRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
            // Optimistic decrement
            window.dispatchEvent(new CustomEvent('notifications-read', { detail: { decrement: true } }));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const markAllRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            // Optimistic reset
            window.dispatchEvent(new CustomEvent('notifications-read', { detail: { count: 0 } }));
            toast.success('All notifications marked as read');
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };


    const getIcon = (type) => {
        switch (type) {
            case 'appointment_booked': return '📅';
            case 'appointment_confirmed': return '✅';
            case 'appointment_rejected': return '❌';
            case 'new_message': return '💬';
            case 'appointment_completed': return '🏁';
            default: return '🔔';
        }
    };

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl text-gray-900">Notifications</h3>
                {notifications.some(n => !n.read) && (
                    <button
                        onClick={markAllRead}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition uppercase tracking-widest"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {loading && (
                <div className="flex justify-center py-10">
                    <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}

            {!loading && notifications.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
                    <p className="text-gray-400 italic">No notifications yet</p>
                </div>
            )}

            <div className="space-y-3">
                {notifications.map((n) => (
                    <div
                        key={n._id}
                        onClick={() => !n.read && markRead(n._id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${n.read
                            ? 'bg-white border-gray-100 opacity-70'
                            : 'bg-indigo-50/30 border-indigo-100 shadow-sm'
                            }`}
                    >
                        <div className="flex gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${n.read ? 'bg-gray-100' : 'bg-white shadow-sm'
                                }`}>
                                {getIcon(n.type)}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className={`text-sm font-bold ${n.read ? 'text-gray-600' : 'text-gray-900'}`}>
                                        {n.title}
                                    </h4>
                                    <span className="text-[10px] text-gray-400 font-medium">
                                        {new Date(n.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                    {n.message}
                                </p>
                            </div>
                            {!n.read && (
                                <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2"></div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NotificationList;
