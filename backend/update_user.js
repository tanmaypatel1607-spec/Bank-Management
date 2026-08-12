const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');
        const updateResult = await User.findOneAndUpdate(
            { email: 'test12@gmail.com' },
            {
                username: 'test',
                password: 'test@123',
                role: 'Super Admin'
            },
            { new: true }
        );

        if (updateResult) {
            console.log('User updated successfully:');
            console.log('Email:', updateResult.email);
            console.log('Username:', updateResult.username);
            console.log('Password:', updateResult.password);
            console.log('Role:', updateResult.role);
        } else {
            console.log('User not found with email test12@gmail.com');
        }
        process.exit(0);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });
