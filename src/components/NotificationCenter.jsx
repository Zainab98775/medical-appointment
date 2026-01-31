import React, { useState, useEffect, useRef } from 'react';
import { notificationAPI } from '../services/api';

/**
 * NotificationCenter Component
 * Dropdown notification center with unread count badge
 */
const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        // Poll for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            console.log('NotificationCenter: Fetching notifications...');
            const res = await notificationAPI.getNotifications();
            const data = res.data || res;
            console.log('NotificationCenter: Successfully fetched notifications', {
                count: data.notifications?.length || 0,
                unreadCount: data.unreadCount || 0
            });
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error('NotificationCenter: Error fetching notifications:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            // Check if notification is already read
            const notif = notifications.find(n => n._id === id);
            if (!notif || notif.read) {
                console.log('NotificationCenter: Notification already read, skipping');
                return; // Already read, don't dispatch event
            }

            console.log('NotificationCenter: Marking notification as read:', id);

            // Optimistically update local state first
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));

            // Dispatch event to update sidebar count
            console.log('NotificationCenter: Dispatching notifications-read event (decrement)');
            window.dispatchEvent(new CustomEvent('notifications-read', { detail: { decrement: true } }));

            // Update on server using our api service (not raw fetch)
            try {
                const res = await notificationAPI.markAsRead(id);
                console.log('NotificationCenter: Server responded to markAsRead:', res);
                console.log('NotificationCenter: Successfully marked as read on server');
            } catch (error) {
                console.error('NotificationCenter: Error marking notification as read on server:', error);
                // Revert optimistic update on error
                setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: false } : n));
                window.dispatchEvent(new CustomEvent('notifications-read', { detail: { decrement: false, increment: true } }));
            }
        } catch (error) {
            console.error('NotificationCenter: Error in markAsRead function:', error);
        }
    };

    const markAllAsRead = async () => {
        setLoading(true);
        try {
            console.log('NotificationCenter: Marking all as read');

            // Optimistically update all to read
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);

            // Dispatch event to reset sidebar count
            console.log('NotificationCenter: Dispatching notifications-read event (count: 0)');
            window.dispatchEvent(new CustomEvent('notifications-read', { detail: { count: 0 } }));

            // Update on server
            const res = await notificationAPI.markAllAsRead();
            console.log('NotificationCenter: Server responded to markAllAsRead:', res);
            console.log('NotificationCenter: Successfully marked all as read on server');
        } catch (error) {
            console.error('NotificationCenter: Error marking all as read on server:', error);
            // Revert on error - next periodic fetch will correct state
            fetchNotifications();
        } finally {
            setLoading(false);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'appointment_booked':
            case 'appointment_confirmed':
                return '📅';
            case 'appointment_rejected':
                return '❌';
            case 'appointment_reminder':
                return '⏰';
            case 'new_message':
                return '💬';
            case 'appointment_completed':
                return '✅';
            default:
                return '🔔';
        }
    };

    const formatTime = (date) => {
        const now = new Date();
        const notifDate = new Date(date);
        const diffMs = now - notifDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return notifDate.toLocaleDateString();
    };

    const toggleDropdown = () => {
        const newIsOpen = !isOpen;
        setIsOpen(newIsOpen);

        // Permanent "mark as seen": clear on server and local
        if (newIsOpen && unreadCount > 0) {
            console.log('NotificationCenter: Dropdown opened, marking all as read (permanent)');
            // Update UI immediately
            setUnreadCount(0);
            window.dispatchEvent(new CustomEvent('notifications-read', { detail: { count: 0 } }));

            // Update server
            notificationAPI.markAllAsRead().catch(err => {
                console.error('NotificationCenter: Failed to mark all as read on server:', err);
            });
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Icon */}
            <button
                onClick={toggleDropdown}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="p-4 border-b bg-gradient-to-r from-indigo-600 to-purple-600">
                        <div className="flex justify-between items-center">
                            <h3 className="font-semibold text-white">Notifications</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    disabled={loading}
                                    className="text-xs text-white hover:underline"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="overflow-y-auto flex-1">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                <svg className="w-12 h-12 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                                <p>No notifications</p>
                            </div>
                        ) : (
                            notifications.map((notif) => (
                                <div
                                    key={notif._id}
                                    onClick={() => markAsRead(notif._id)}
                                    className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition ${!notif.read ? 'bg-indigo-50' : ''
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{getNotificationIcon(notif.type)}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-medium ${!notif.read ? 'text-indigo-900' : 'text-gray-900'}`}>
                                                {notif.title}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                                            <p className="text-xs text-gray-500 mt-1">{formatTime(notif.createdAt)}</p>
                                        </div>
                                        {!notif.read && (
                                            <span className="w-2 h-2 bg-indigo-600 rounded-full mt-2"></span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
