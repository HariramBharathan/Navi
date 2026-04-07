const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, maxlength: 200 },
    type: { type: String, enum: ['INTERNSHIP', 'WORKSHOP', 'HACKATHON', 'COMPETITION'], required: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    status: { type: String, enum: ['UPCOMING', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'COMPLETED'], default: 'UPCOMING', required: true },
    score: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    certificate: {
        fileUrl: String,
        uploadedAt: Date
    }
});

module.exports = mongoose.model('Activity', activitySchema);
