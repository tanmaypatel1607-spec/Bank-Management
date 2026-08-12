const mongoose = require('mongoose');
const User = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        // The email from the screenshot
        const inputEmail = 'pateltanmay4844@gmail.com';
        console.log(`Checking for user: ${inputEmail}`);

        const user = await User.findOne({ email: inputEmail });

        if (user) {
            console.log('SUCCESS: User found in database.');
            console.log(user);
        } else {
            console.log('ERROR: User not found in database.');
            console.log('This explains why you are seeing the error.');

            // List valid Super Admins to help the user
            console.log('\n--- Valid Super Admins you can use ---');
            const superAdmins = await User.find({ role: 'Super Admin' });
            if (superAdmins.length > 0) {
                superAdmins.forEach(admin => {
                    console.log(`Email: ${admin.email}, Name: ${admin.name}`);
                });
            } else {
                console.log('No Super Admins found in database.');
            }
            console.log('--------------------------------------');
        }
        process.exit(0);
    })
    .catch(err => {
        console.error('Database connection error:', err);
        process.exit(1);
    });
