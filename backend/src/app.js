const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();
const patientRoutes = require("./routes/patientRoutes");

const errorHandler = require("./middleware/errorHandler");

const app = express();

/**
 * =========================
 * SECURITY MIDDLEWARE
 * =========================
 */
app.use(helmet());

/**
 * =========================
 * CORS CONFIGURATION
 * =========================
 */
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/**
 * =========================
 * BODY PARSERS
 * =========================
 */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

/**
 * =========================
 * LOGGING
 * =========================
 */
app.use(morgan("combined"));

/**
 * =========================
 * HEALTH CHECK
 * =========================
 */
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running",
  });
});

/**
 * =========================
 * API ROUTES
 * =========================
 */
app.use("/api/auth", require("./routes/authRoutes"));
app.use('/api/doctor', require('./routes/doctorRoutes'));
app.use("/api/patient", patientRoutes);
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));






// app.use("/api/doctors", require("./routes/doctorRoutes"));
// app.use("/api/appointments", require("./routes/appointmentRoutes"));

/**
 * =========================
 * 404 HANDLER
 * =========================
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

/**
 * =========================
 * GLOBAL ERROR HANDLER
 * =========================
 */
app.use(errorHandler);

module.exports = app;
