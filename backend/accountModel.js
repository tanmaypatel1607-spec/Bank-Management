const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    trustId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trust', required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['Bank', 'Cash'], required: true },
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
    description: { type: String, default: '' },
    balance: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Account', accountSchema);
