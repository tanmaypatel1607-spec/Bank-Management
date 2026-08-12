const mongoose = require('mongoose');
const Role = require('./roleModal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => {
        console.log('Connected to MongoDB');
        verifyRoles();
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });

const verifyRoles = async () => {
    try {
        const roles = await Role.find({}).sort({ id: 1 });
        console.log('--- Current Roles in DB ---');
        console.log(JSON.stringify(roles, null, 2));
        console.log('---------------------------');

        if (roles.length === 4) {
            console.log('✅ Success: Function existing roles match expected count.');
        } else {
            console.log('❌ Error: Expected 4 roles, found ' + roles.length);
        }

    } catch (error) {
        console.error('Error verifying roles:', error);
    } finally {
        mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};
