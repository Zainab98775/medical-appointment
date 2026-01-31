import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationAPI, patientAPI, doctorAPI, chatAPI } from '../services/api';

const Sidebar = ({ role = 'patient', activeSection, onSectionChange }) => {
    const [isOpen, setIsOpen] = useState(true);
    const navigate = useNavigate();

    const patientSections = [
        { id: 'browse', label: 'Browse Doctors', icon: '🔍' },
        { id: 'appointments', label: 'My Appointments', icon: '📅' },
        { id: 'notifications', label: 'Notifications', icon: '🔔' },
        { id: 'chat', label: 'Messages', icon: '💬' },
        // { id: 'documents', label: 'Documents', icon: '📄' },
        // { id: 'prescriptions', label: 'Prescriptions', icon: '💊' },
        // { id: 'profile', label: 'Profile Settings', icon: '⚙️' },
    ];

    const doctorSections = [
        { id: 'profile', label: 'Profile Setup', icon: '👨‍⚕️' },
        { id: 'appointments', label: 'Appointments', icon: '📅' },
        { id: 'notifications', label: 'Notifications', icon: '🔔' },
        { id: 'chat', label: 'Messages', icon: '💬' },
        // { id: 'prescriptions', label: 'Prescriptions', icon: '💊' },
        // { id: 'patients', label: 'Patient History', icon: '📋' },
        { id: 'reviews', label: 'My Reviews', icon: '⭐' },
    ];

    const adminSections = [
        { id: 'dashboard', label: 'System Control', icon: '🛡️' },
        { id: 'users', label: 'Manage Users', icon: '👥' },
        { id: 'appointments', label: 'Monitor Apps', icon: '🕵️' },
        { id: 'announcements', label: 'Broadcasting', icon: '📢' },
        // { id: 'content', label: 'Static Content', icon: '📄' },
        // { id: 'notifications', label: 'System Alerts', icon: '🔔' },
    ];

    const sections = role === 'admin' ? adminSections : (role === 'doctor' ? doctorSections : patientSections);

    const [unreadCount, setUnreadCount] = useState(0);
    const [unreadMessages, setUnreadMessages] = useState(0);

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        const fetchCounts = async () => {
            try {
                console.log('Sidebar: Fetching counts from server...');
                // Fetch notification unread count from data property
                const notifRes = await notificationAPI.getNotifications(true);
                const newNotifCount = notifRes.data?.unreadCount || 0;
                console.log('Sidebar: Server returned notification count:', newNotifCount);
                setUnreadCount(newNotifCount);

                // Fetch real unread message count
                const chatRes = await chatAPI.getUnreadCount();
                const newMsgCount = chatRes.data?.count || chatRes.count || 0;
                console.log('Sidebar: Server returned message count:', newMsgCount);
                setUnreadMessages(newMsgCount);
            } catch (error) {
                console.error('Error fetching sidebar counts:', error);
            }
        };

        fetchCounts();
        const interval = setInterval(fetchCounts, 30000); // Poll every 30s

        // Listen for custom event to update immediately
        const handleMessagesRead = () => {
            console.log('Sidebar: Messages read event received, updating count...');
            fetchCounts();
        };
        const handleNotificationsRead = (e) => {
            console.log('Sidebar: Notifications read event received', e.detail);
            console.log('Sidebar: Current unreadCount before update:', unreadCount);

            if (e.detail?.count !== undefined) {
                console.log('Sidebar: Setting count to:', e.detail.count);
                setUnreadCount(e.detail.count);
            } else if (e.detail?.decrement) {
                console.log('Sidebar: Decrementing count by 1');
                setUnreadCount(prev => {
                    const newCount = Math.max(0, prev - 1);
                    console.log('Sidebar: Count changed from', prev, 'to', newCount);
                    return newCount;
                });
            }

            // Removed immediate re-fetch

        };

        window.addEventListener('messages-read', handleMessagesRead);
        window.addEventListener('notifications-read', handleNotificationsRead);

        return () => {
            clearInterval(interval);
            window.removeEventListener('messages-read', handleMessagesRead);
            window.removeEventListener('notifications-read', handleNotificationsRead);
        };

    }, [role]); // Removed activeSection from dependencies to prevent re-registering listeners

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
        window.location.reload();
    };

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 bg-indigo-600 text-white p-2 rounded-lg shadow-lg"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            {/* Sidebar */}
            <div
                className={`fixed left-0 top-0 h-full bg-gradient-to-b from-indigo-900 to-purple-900 text-white transition-transform duration-300 z-40 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:translate-x-0 w-64 shadow-2xl`}
            >
                <div className="p-6">
                    <h2 className="text-2xl font-bold mb-2">
                        {role === 'admin' ? '🛡️ Admin' : (role === 'doctor' ? '👨‍⚕️ Doctor' : '🏥 Patient')}
                    </h2>
                    <p className="text-indigo-200 text-sm">Dashboard</p>
                </div>

                <nav className="px-4 space-y-2">
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            onClick={() => {
                                onSectionChange(section.id);
                                if (window.innerWidth < 1024) setIsOpen(false);

                                // Permanent "mark as seen" for notifications
                                if (section.id === 'notifications') {
                                    console.log('Sidebar: Notifications clicked, marking all as read (permanent)');
                                    setUnreadCount(0);
                                    notificationAPI.markAllAsRead().catch(err => {
                                        console.error('Sidebar: Failed to mark all as read on server:', err);
                                    });
                                }

                                // For chat, we don't automatically mark all as read on just clicking the tab
                                // usually that happens when entering the specific chat room which is handled in ChatInterface.jsx
                                if (section.id === 'chat') {
                                    console.log('Sidebar: Chat clicked, clearing count locally');
                                    setUnreadMessages(0);
                                }
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeSection === section.id
                                ? 'bg-white text-indigo-900 shadow-lg'
                                : 'text-white hover:bg-white/10'
                                }`}
                        >
                            <span className="text-xl">{section.icon}</span>
                            <span className="font-medium flex-1 text-left">{section.label}</span>
                            {section.id === 'notifications' && unreadCount > 0 && (
                                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                                    {unreadCount}
                                </span>
                            )}
                            {section.id === 'chat' && unreadMessages > 0 && (
                                <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                                    {unreadMessages}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-full p-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-700 transition"
                    >
                        <span className="text-xl">🚪</span>
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-30"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </>
    );
};

export default Sidebar;
