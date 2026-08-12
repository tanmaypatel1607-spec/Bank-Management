const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        const additionalUsers = [
            {
                name: "Auditor User",
                email: "auditor123@gmail.com",
                username: "auditor123",
                role: "Auditor",
                status: "Active",
                password: "auditor"
            },
            {
                name: "Committee Member",
                email: "committee123@gmail.com",
                username: "committee123",
                role: "Committee Member",
                status: "Active",
                password: "committee"
            }
        ];

        for (const userData of additionalUsers) {
            const existing = await User.findOne({ email: userData.email });
            if (existing) {
                console.log(`User ${userData.email} already exists. Updating...`);
                await User.findByIdAndUpdate(existing._id, userData);
            } else {
                console.log(`Creating new user: ${userData.email}...`);
                await User.create(userData);
            }
        }

        console.log('Additional users created/updated successfully.');
        console.log('Auditor: auditor123@gmail.com / auditor');
        console.log('Committee Member: committee123@gmail.com / committee');
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
