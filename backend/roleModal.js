const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    role: { type: String, required: true },
    permissions: [{
        module: String,
        view: { type: Boolean, default: false },
        add: { type: Boolean, default: false },
        edit: { type: Boolean, default: false },
        delete: { type: Boolean, default: false }
    }],
    status: { type: String, default: 'Active' },
    description: String
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
