const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    trustId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trust', required: true },
    type: { type: String, enum: ['Credit', 'Debit'], required: true },
    amount: { type: Number, required: true },
    category: { type: String, default: 'General' },
    referenceModel: { type: String, enum: ['Donation', 'Expense', 'Income', 'Transfer', 'Manual'], required: true },
    referenceId: { type: mongoose.Schema.Types.ObjectId },
    description: { type: String, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['Pending', 'Completed', 'Cancelled'], default: 'Completed' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);
