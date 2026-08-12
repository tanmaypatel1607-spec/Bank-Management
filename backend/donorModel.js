const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    pan: { type: String, required: true, unique: true },
    type: {
        type: String,
        enum: ['Member', 'Sponsor', 'General'],
        default: 'General'
    },
    category: {
        type: String,
        enum: ['Individual', 'Organization'],
        default: 'Individual'
    },
    totalContribution: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donor', donorSchema);
