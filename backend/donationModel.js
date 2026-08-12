const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    receiptNumber: { type: String, required: true },
    date: { type: Date, default: Date.now },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
    purpose: { type: String, required: true },
    method: {
        type: String,
        enum: ['Cash', 'Bank Transfer', 'Cheque', 'UPI'],
        default: 'Cash'
    },
    amount: { type: Number, required: true },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Cancelled'],
        default: 'Completed'
    },
    transactionId: { type: String },
    eligibleForTaxBenefit: { type: Boolean, default: false },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donation', donationSchema);
