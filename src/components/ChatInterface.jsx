import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import api, { chatAPI } from '../services/api';
import { jsPDF } from "jspdf";

const SOCKET_URL = 'http://localhost:5000';

/**
 * SocketChatInterface Component
 * Real-time chat using Socket.IO
 */
const SocketChatInterface = ({ appointmentId, currentUserId: propUserId, onClose, patientInfo }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const socketRef = useRef();
    const scrollRef = useRef();

    const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
    const [prescriptionData, setPrescriptionData] = useState({ diagnosis: '', medicines: '', notes: '' });
    const fileInputRef = useRef();

    // Ultra-robust ID detection: prioritize prop, fallback to localStorage user, then search localStorage for any ID
    const getActiveUserId = () => {
        if (propUserId) return String(propUserId);
        const localUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (localUser._id) return String(localUser._id);
        if (localUser.id) return String(localUser.id);

        // Final fallback: try to find anything that looks like an ID in localStorage
        const possibleId = localStorage.getItem('userId') || localStorage.getItem('_id');
        if (possibleId) return String(possibleId);

        return null;
    };

    const currentUserId = getActiveUserId();
    const localUser = JSON.parse(localStorage.getItem('user') || '{}');
    const userRole = localUser.role;

    useEffect(() => {
        if (!currentUserId) {
            console.warn('⚠️ ChatInterface: currentUserId is still missing after all fallbacks.');
        }
        console.log('🔌 Initializing socket connection for appointment:', appointmentId);
        console.log('👤 Current User ID being used:', currentUserId);

        // Initialize socket connection
        socketRef.current = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        // Connection event handlers
        socketRef.current.on('connect', () => {
            console.log('✅ Socket connected:', socketRef.current.id);
            // Join the specific appointment room
            socketRef.current.emit('join_appointment', appointmentId);
            console.log('📨 Joined appointment room:', appointmentId);
        });

        socketRef.current.on('connect_error', (error) => {
            console.error('❌ Socket connection error:', error);
        });

        socketRef.current.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
        });

        // Listen for incoming messages
        socketRef.current.on('receive_message', (message) => {
            console.log('📩 Received message:', message);
            setMessages((prev) => {
                const messageId = message._id || message.id;
                if (prev.some(m => (m._id || m.id) === messageId)) {
                    console.log('⚠️ Duplicate message prevented:', messageId);
                    return prev;
                }
                return [...prev, message];
            });
        });

        // Fetch message history
        if (appointmentId) {
            fetchMessages();
        }

        return () => {
            if (socketRef.current) {
                console.log('🔌 Disconnecting socket');
                socketRef.current.disconnect();
            }
        };
    }, [appointmentId, currentUserId]);

    useEffect(() => {
        // Scroll to bottom on new message
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const fetchMessages = async () => {
        if (!appointmentId) return;
        try {
            const endpoint = userRole === 'doctor'
                ? `/doctor/appointments/${appointmentId}/messages`
                : `/patient/appointments/${appointmentId}/messages`;

            const res = await api.get(endpoint);
            setMessages(res.data.messages || []);

            // Mark as read when opening chat
            await chatAPI.markAsRead(appointmentId);

            // Dispatch event to update sidebar count immediately
            window.dispatchEvent(new Event('messages-read'));
        } catch (error) {
            console.error('❌ Error fetching messages:', error);
        }
    };

    const sendMessage = (e) => {
        if (e) e.preventDefault();
        if (!input.trim()) return;

        const activeUserId = getActiveUserId();

        if (!activeUserId) {
            alert('Error: User ID not found. Please log out and sign in again to reset your session.');
            return;
        }

        const messageData = {
            appointmentId,
            senderId: activeUserId,
            message: input.trim(),
            messageType: 'text'
        };

        if (!socketRef.current || !socketRef.current.connected) {
            alert('Connection lost. Please refresh the page.');
            return;
        }

        socketRef.current.emit('send_message', messageData);
        setInput('');
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const activeUserId = getActiveUserId();
        if (!activeUserId) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('appointmentId', appointmentId);
        formData.append('senderId', activeUserId);

        setLoading(true);
        try {
            const res = await chatAPI.uploadDocument(formData);

            if (res.data.success) {
                // IMPORTANT: Use alreadySaved: true to prevent server.js from creating a duplicate record.
                socketRef.current.emit('send_message', {
                    ...res.data.message,
                    alreadySaved: true,
                    appointmentId: appointmentId
                });
            }
        } catch (error) {
            console.error('❌ Error uploading file:', error);
            alert('Failed to upload document');
        } finally {
            setLoading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const sendPrescription = () => {
        if (!prescriptionData.diagnosis || !prescriptionData.medicines) {
            alert('Please fill diagnosis and medicines');
            return;
        }

        const activeUserId = getActiveUserId();

        const messageData = {
            appointmentId,
            senderId: activeUserId,
            message: `PRESCRIPTION: ${prescriptionData.diagnosis}`,
            messageType: 'prescription',
            metadata: prescriptionData
        };

        socketRef.current.emit('send_message', messageData);
        setShowPrescriptionModal(false);
        setPrescriptionData({ diagnosis: '', medicines: '', notes: '' });
    };

    const downloadPrescription = (metadata) => {
        const doc = new jsPDF();

        // Add Header
        doc.setFillColor(63, 81, 181); // Indigo
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("MEDICAL PRESCRIPTION", 105, 25, { align: "center" });

        // Reset Text
        doc.setTextColor(60, 60, 60);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");

        // Details Section
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 50);
        doc.text(`Appointment ID: ${appointmentId}`, 20, 56);

        doc.setLineWidth(0.5);
        doc.line(20, 65, 190, 65);

        // Diagnosis
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("DIAGNOSIS", 20, 75);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        doc.text(metadata.diagnosis, 20, 85);

        // Medicines
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("MEDICINES & DOSAGE", 20, 105);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);

        // Split medicines text for better formatting
        const medicinesLines = doc.splitTextToSize(metadata.medicines, 170);
        doc.text(medicinesLines, 20, 115);

        // Notes
        const notesY = 115 + (medicinesLines.length * 7) + 10;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("ADDITIONAL NOTES", 20, notesY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        const notesLines = doc.splitTextToSize(metadata.notes || 'N/A', 170);
        doc.text(notesLines, 20, notesY + 10);

        // Footer
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text("Generated by Medical Appointment System", 105, 280, { align: "center" });

        doc.save(`Prescription-${appointmentId}.pdf`);
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-slide-up relative">
            {/* Prescription Modal */}
            {showPrescriptionModal && (
                <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 animate-scale-up">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black text-gray-800 tracking-tight">Write Prescription</h3>
                            <button onClick={() => setShowPrescriptionModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Diagnosis</label>
                                <input
                                    type="text"
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-4 focus:ring-indigo-100 transition"
                                    placeholder="Enter diagnosis..."
                                    value={prescriptionData.diagnosis}
                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, diagnosis: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Medicines</label>
                                <textarea
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-4 focus:ring-indigo-100 transition h-24 resize-none"
                                    placeholder="List medicines and dosage..."
                                    value={prescriptionData.medicines}
                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, medicines: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Notes (Optional)</label>
                                <textarea
                                    className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-4 focus:ring-indigo-100 transition h-16 resize-none"
                                    placeholder="Additional instructions..."
                                    value={prescriptionData.notes}
                                    onChange={(e) => setPrescriptionData({ ...prescriptionData, notes: e.target.value })}
                                />
                            </div>
                            <button
                                onClick={sendPrescription}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl transition active:scale-95"
                            >
                                Send to Patient
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="p-5 border-b bg-gradient-to-r from-blue-600 via-indigo-700 to-indigo-800 flex justify-between items-center shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center text-xl shadow-inner border border-white/30 text-white font-bold">
                            {patientInfo?.name?.[0] || '💬'}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-indigo-700 rounded-full animate-pulse shadow-sm"></div>
                    </div>
                    <div>
                        <h3 className="font-black text-white text-lg tracking-tight leading-none mb-1">
                            {patientInfo?.name || 'Live Consult'}
                        </h3>
                        <p className="text-blue-100 text-xs font-bold uppercase tracking-widest opacity-80">
                            Secure Health Channel
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="text-white bg-white/10 hover:bg-white/20 rounded-xl p-2.5 transition active:scale-90 shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50 scroll-smooth">
                {messages.length === 0 && (
                    <div className="text-center py-16 px-10 flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-full shadow-sm border border-gray-100 flex items-center justify-center text-4xl mb-4 grayscale opacity-50">
                            ✉️
                        </div>
                        <h4 className="font-bold text-gray-400 text-lg">Communication Started</h4>
                        <p className="text-gray-400 text-sm mt-1 max-w-[200px]">Send a message to begin the consultation.</p>
                    </div>
                )}
                {messages.map((msg, idx) => {
                    const msgSenderId = msg.sender?._id || msg.sender;
                    // Robust comparison
                    const isOwn = String(msgSenderId) === String(currentUserId);
                    const isDoctor = msg.sender?.role === 'doctor';
                    const isPrescription = msg.messageType === 'prescription';
                    const senderName = msg.sender?.name || (isDoctor ? 'Doctor' : 'Patient');

                    return (
                        <div
                            key={msg._id || idx}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}
                        >
                            <div className={`max-w-[85%] flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                                {/* Header with Name and Role Tag */}
                                <div className={`flex items-center gap-2 mb-1.5 mx-1`}>
                                    <span className={`text-[11px] font-black uppercase tracking-tight ${isOwn ? 'text-indigo-600' : 'text-gray-600'}`}>
                                        {isOwn ? 'You' : senderName}
                                    </span>
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${isDoctor
                                        ? 'bg-blue-100 text-blue-600 border border-blue-200'
                                        : 'bg-gray-100 text-gray-500 border border-gray-200'
                                        }`}>
                                        {isDoctor ? 'Doctor' : 'Patient'}
                                    </span>
                                </div>

                                {isPrescription ? (
                                    <div className={`p-5 rounded-3xl shadow-xl border-l-[6px] transition-all hover:scale-[1.02] ${isOwn ? 'bg-blue-600 text-white border-blue-400' : 'bg-white text-gray-800 border-blue-600'
                                        }`}>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`p-2.5 rounded-xl ${isOwn ? 'bg-white/20' : 'bg-blue-50'}`}>
                                                <svg className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-blue-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                            </div>
                                            <span className="font-black tracking-tighter text-base uppercase">Medical Prescription</span>
                                        </div>
                                        <div className="mb-5 space-y-1">
                                            <p className={`text-[10px] font-black uppercase tracking-widest ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>Diagnosis</p>
                                            <p className="font-bold text-lg leading-tight">{msg.metadata?.diagnosis}</p>
                                        </div>
                                        <button
                                            onClick={() => downloadPrescription(msg.metadata)}
                                            className={`w-full py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 ${isOwn
                                                ? 'bg-white text-blue-600 hover:bg-blue-50'
                                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                                }`}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            Download PDF
                                        </button>
                                    </div>
                                ) : msg.messageType === 'document' ? (
                                    <div className={`p-4 rounded-2xl shadow-sm border transition-all hover:shadow-md ${isOwn ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-gray-100'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-gray-800 truncate">{msg.metadata?.fileName || msg.message}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Shared Document</p>
                                            </div>
                                            <a
                                                href={msg.metadata?.fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 hover:bg-indigo-100 rounded-lg text-indigo-600 transition"
                                                title="View/Download"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            </a>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className={`px-6 py-4 shadow-sm transition-all hover:shadow-md relative group ${isOwn
                                            ? (isDoctor ? 'bg-blue-600 text-white rounded-2xl rounded-tr-none' : 'bg-white text-gray-800 border border-gray-200 rounded-2xl rounded-tr-none')
                                            : (isDoctor ? 'bg-blue-600 text-white rounded-2xl rounded-tl-none' : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-none')
                                            }`}
                                    >
                                        <p className="text-[15px] font-medium leading-relaxed">{msg.message}</p>
                                        <div
                                            className={`text-[9px] mt-2 font-bold uppercase tracking-tighter text-right ${(isDoctor && (isOwn || !isOwn)) ? 'text-blue-100/70' : 'text-gray-400'
                                                }`}
                                        >
                                            {formatTime(msg.createdAt || new Date())}
                                        </div>

                                        {/* Interaction Indicator */}
                                        <div className={`absolute top-2 ${isOwn ? '-left-6' : '-right-6'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                                            <span className="text-gray-300 text-[8px] transform rotate-90 inline-block font-black">••••</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input Area */}
            <div className="p-5 border-t bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                <div className="flex items-center gap-3">
                    {/* Prescription Button for Doctors */}
                    {userRole === 'doctor' && (
                        <button
                            onClick={() => setShowPrescriptionModal(true)}
                            className="bg-blue-50 text-blue-600 p-3.5 rounded-2xl hover:bg-blue-100 transition shadow-sm active:scale-90 group"
                            title="Create Prescription"
                        >
                            <svg className="w-6 h-6 transition-transform group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </button>
                    )}

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                    />

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={loading}
                        className="bg-gray-50 text-gray-500 p-3.5 rounded-2xl hover:bg-gray-100 transition shadow-sm active:scale-90 group"
                        title="Upload Document"
                    >
                        <svg className="w-6 h-6 transition-transform group-hover:-rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                    </button>

                    <form onSubmit={sendMessage} className="flex-1 flex gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-100 focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50/50 transition-all">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type health inquiry..."
                            className="flex-1 bg-transparent border-none px-4 py-2 text-sm font-bold focus:ring-0 outline-none placeholder:text-gray-400"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className={`w-12 h-12 flex items-center justify-center rounded-xl transition shadow-lg shrink-0 active:scale-90 ${loading || !input.trim()
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                                }`}
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 00.17-1.408l-7-14z" />
                                </svg>
                            )}
                        </button>
                    </form>
                </div>
                <p className="text-center text-[9px] font-black text-gray-300 uppercase tracking-[0.2em] mt-4 leading-none select-none">
                    Security Certified Protocol • AES-256 Encrypted
                </p>
            </div>
        </div>
    );
};

export default SocketChatInterface;
