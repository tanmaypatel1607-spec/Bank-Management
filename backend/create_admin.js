const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        const userData = {
            name: "Admin User",
            email: "admin123@gmail.com",
            username: "admin123",
            role: "Admin",
            status: "Active",
            password: "admin"
        };

        const existing = await User.findOne({ email: userData.email });
        if (existing) {
            console.log('Admin user already exists. Updating...');
            await User.findByIdAndUpdate(existing._id, userData);
        } else {
            console.log('Creating new admin user...');
            await User.create(userData);
        }

        console.log('Admin user created/updated successfully.');
        console.log('Email: admin123@gmail.com');
        console.log('Password: admin');
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
