const app = require('./app');

const db = require("./config/database");
require("dotenv").config();

const PORT = process.env.PORT || 5000;

/**
 * =========================
 * CONNECT TO MONGODB
 * =========================
 */
db.connectDB();

/**
 * =========================
 * START SERVER WITH SOCKET.IO
 * =========================
 */
const http = require('http');
const socketIO = require('socket.io');

const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  // Join appointment room
  socket.on('join_appointment', (appointmentId) => {
    socket.join(appointmentId);
    console.log(`📨 User ${socket.id} joined appointment room: ${appointmentId}`);

    // Notify the room
    const roomSize = io.sockets.adapter.rooms.get(appointmentId)?.size || 0;
    console.log(`👥 Room ${appointmentId} now has ${roomSize} participant(s)`);
  });

  // Handle chat messages
  socket.on('send_message', async (data) => {
    console.log('📩 Received message from socket:', socket.id);
    console.log('📝 Message data:', data);

    const { appointmentId, message, senderId, messageType, metadata } = data;

    if (!appointmentId || !message || !senderId) {
      console.error('❌ Invalid message data:', data);
      socket.emit('error', { message: 'Invalid message data' });
      return;
    }

    // Save message to database IF NOT ALREADY SAVED (e.g. from document upload)
    const ChatMessage = require('./models/ChatMessage');
    try {
      let chatMessage;

      if (data.alreadySaved) {
        console.log('📄 Message already saved (document upload), skipping DB creation');
        chatMessage = data;
      } else {
        console.log('💾 Saving message to database...');
        chatMessage = await ChatMessage.create({
          appointment: appointmentId,
          sender: senderId,
          message,
          messageType: messageType || 'text',
          metadata: metadata || null
        });

        console.log('✅ Message saved with ID:', chatMessage._id);
        await chatMessage.populate('sender', 'name role');
        console.log('✅ Message populated with sender info');
      }

      // Broadcast to appointment room (including sender)
      console.log(`📡 Broadcasting message to room: ${appointmentId}`);
      io.to(appointmentId).emit('receive_message', chatMessage);
      console.log('✅ Message broadcast complete');

      // 🔔 CREATE NOTIFICATION FOR RECIPIENT
      try {
        const Appointment = require('./models/Appointment');
        const { createNotification } = require('./controllers/notificationController');

        const appointment = await Appointment.findById(appointmentId).populate('doctor');
        if (appointment) {
          // Identify recipient: if sender is patient, recipient is doctor's user ID. 
          // If sender is doctor, recipient is appointment.patient (User ID).
          let recipientId = null;

          if (String(senderId) === String(appointment.patient)) {
            // Sender is patient -> recipient is doctor
            const doctor = await require('./models/Doctor').findById(appointment.doctor).populate('user');
            recipientId = doctor?.user?._id;
          } else {
            // Sender is doctor -> recipient is patient
            recipientId = appointment.patient;
          }

          if (recipientId && String(recipientId) !== String(senderId)) {
            const User = require('./models/User');
            const sender = await User.findById(senderId);
            const senderName = sender?.name || "Someone";

            await createNotification(
              recipientId,
              'new_message',
              'New Message Received',
              `New message from ${senderName}: ${message.substring(0, 30)}${message.length > 30 ? '...' : ''}`,
              chatMessage._id,
              'ChatMessage'
            );
            console.log('🔔 Notification created for recipient:', recipientId);
          }
        }
      } catch (notifErr) {
        console.error('❌ Notification trigger failed:', notifErr);
      }

    } catch (error) {
      console.error('❌ Error saving/broadcasting message:', error);
      console.error('Error stack:', error.stack);
      socket.emit('error', { message: 'Failed to save message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

/**
 * =========================
 * HANDLE UNHANDLED PROMISE REJECTIONS
 * =========================
 */
process.on("unhandledRejection", (err) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});

/**
 * =========================
 * HANDLE SIGTERM SIGNAL (e.g., Heroku shutdown)
 * =========================
 */
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
  });
});

module.exports = server;

