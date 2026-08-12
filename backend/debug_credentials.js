const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');
        const user = await User.findOne({ email: 'test12@gmail.com' });
        if (user) {
            console.log('User found:');
            console.log('Email:', user.email);
            console.log('Username:', user.username);
            console.log('Password:', user.password);
            console.log('Role:', user.role);
        } else {
            console.log('User not found with email test12@gmail.com');
        }
        process.exit(0);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });
