const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => {
        console.log('Connected to MongoDB');
        listUsers();
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });

async function listUsers() {
    try {
        const users = await User.find({});
        console.log('--- All Users ---');
        users.forEach(user => {
            console.log(`Username: ${user.username}, Email: ${user.email}, Role: ${user.role}, Name: ${user.name}`);
        });
        console.log('-----------------');
    } catch (error) {
        console.error('Error listing users:', error);
    } finally {
        mongoose.disconnect();
    }
}
