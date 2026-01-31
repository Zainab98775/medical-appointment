const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // optional, agar patient info chahiye
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: false
  },
  content: {
    type: String,
    required: true
  }
}, { timestamps: true }); // automatically adds createdAt & updatedAt

module.exports = mongoose.model('Prescription', PrescriptionSchema);
