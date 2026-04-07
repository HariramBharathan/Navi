const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, maxlength: 100 },
    password: { type: String, required: true },
    fullName: { type: String, required: true, maxlength: 100 },
    role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT', required: true },
    department: { type: String, maxlength: 100 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
