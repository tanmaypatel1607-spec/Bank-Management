const mongoose = require('mongoose');

const trustSchema = new mongoose.Schema({
    name: { type: String, default: 'patel' },
    registrationDate: { type: String, default: '' },
    registrationNumber: { type: String, default: '' },
    panNumber: { type: String, default: '' },
    tanNumber: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    bankAccounts: [{
        bankName: { type: String, default: '' },
        accountNumber: { type: String, default: '' },
        ifsc: { type: String, default: '' }
    }],
    cashAccounts: [{
        accountName: { type: String, default: '' },
        reference: { type: String, default: '' },
        details: { type: String, default: '' }
    }],
    financialYear: {
        startMonth: { type: String, default: 'April' },
        endMonth: { type: String, default: 'March' }
    }
}, { timestamps: true });

module.exports = mongoose.model('Trust', trustSchema);
