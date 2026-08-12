const mongoose = require('mongoose');
const User = require('./usermodal');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        const userData = {
            name: "Tanmay Patel",
            email: "pateltanmay4844@gmail.com",
            username: "pateltanmay",
            role: "Super Admin",
            status: "Active",
            password: "123456" // Default from schema
        };

        const existing = await User.findOne({ email: userData.email });
        if (existing) {
            console.log('User already exists. Updating...');
            await User.findByIdAndUpdate(existing._id, userData);
        } else {
            console.log('Creating new user...');
            await User.create(userData);
        }

        console.log('User seeding completed successfully.');
        process.exit(0);
    })
    .catch(err => {
        console.error('Error seeding user:', err);
        process.exit(1);
    });
