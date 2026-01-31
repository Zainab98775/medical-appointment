const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    trim: true
  },
  experience: {
    type: Number,
    min: 0,
    default: 0
  },
  bio: {
    type: String,
    trim: true,
    default: ''
  },
  photo: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    trim: true,
    default: ''
  },
  consultationFee: {
    type: Number,
    min: 0,
    default: 0
  },
  availability: [{
    day: {
      type: String,
      enum: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      required: true
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true }
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', DoctorSchema);
