const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'faculty', 'admin'],
    required: true
  },
  department: String // Optional, mainly for faculty
}, { timestamps: true, collection: 'users' }); // Explicitly set the collection name here

module.exports = mongoose.model('User', userSchema);