const mongoose = require('mongoose');

// Connect to MongoDB (Local or Atlas)
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    username: String,
    role: String,
    status: String,
    password: { type: String, default: '123456' },
    trustId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trust' }
});

module.exports = mongoose.model('User', userSchema);
