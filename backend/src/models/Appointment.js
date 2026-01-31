const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  startTime: String,
  endTime: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'no-show'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
