const mongoose = require('mongoose');
const userModel = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        // Normalize "Committee Members" to "Committee Member"
        const result = await userModel.updateMany(
            { role: 'Committee Members' },
            { $set: { role: 'Committee Member' } }
        );

        console.log(`Updated ${result.modifiedCount} users from "Committee Members" to "Committee Member"`);

        // List all roles currently in use by users
        const activeRoles = await userModel.distinct('role');
        console.log('Current roles in Users collection:', activeRoles);

        process.exit(0);
    })
    .catch(err => {
        console.error('Connection error:', err);
        process.exit(1);
    });
