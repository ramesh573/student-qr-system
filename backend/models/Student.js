const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: { type: String, required: true },
  collegeId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  year: { type: Number, required: true },
  phoneNumber: { type: String },
  qrCode: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  collection: 'students' // Explicitly set the collection name here
});

module.exports = mongoose.model('Student', studentSchema);