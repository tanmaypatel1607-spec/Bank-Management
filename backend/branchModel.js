const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String },
    phone: { type: String },
    email: { type: String },
    isMainBranch: { type: Boolean, default: false },
    trustId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trust' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Branch', branchSchema);
