const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimeType: String,
  size: Number,
  url: String, // local path or S3 url
  uploadedAt: { type: Date, default: Date.now },
});

const PatientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    preferredTimezone: {
      type: String,
      default: "UTC",
    },
    documents: {
      type: [DocumentSchema],
      default: [],
    },
    medicalHistory: {
      type: String,
      default: '',
    },
    phone: { type: String, default: "" },
    // additional patient-specific fields can go here
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", PatientSchema);