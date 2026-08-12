const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Account = require('./accountModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Bank Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedBankDemo = async () => {
    try {
        console.log('Clearing existing bank accounts...');
        await Account.deleteMany({});
        
        // 1. Get or Create the Trust
        let trust = await Trust.findOne({ name: 'Pratham Education Foundation' });
        if (!trust) {
            trust = await Trust.create({
                name: 'Pratham Education Foundation',
                registrationNumber: 'REG123456',
                address: 'Main Office, Mumbai',
                email: 'pratham@example.com',
                phone: '9876543210'
            });
            console.log('Created Pratham Education Foundation Trust');
        }

        // 2. Add 6 other dummy trusts to make the count 7 (as per screenshot)
        const otherTrustsCount = await Trust.countDocuments({ name: { $ne: 'Pratham Education Foundation' } });
        if (otherTrustsCount < 6) {
            for (let i = otherTrustsCount + 1; i <= 6; i++) {
                await Trust.create({
                    name: `Supporting Trust ${i}`,
                    registrationNumber: `REG-SUPPORT-${i}`
                });
            }
            console.log('Seeded 6 extra trusts for total count of 7');
        }

        // 3. Create the accounts from the screenshot
        console.log('Seeding specific Bank & Cash accounts...');
        
        // Bank Account
        await Account.create({
            trustId: trust._id,
            name: 'State Bank of India',
            type: 'Bank',
            accountNumber: '321456987123',
            ifsc: 'SBIN0000456',
            balance: 50000
        });

        // Cash Account
        await Account.create({
            trustId: trust._id,
            name: 'Main Cash Account',
            type: 'Cash',
            accountNumber: '321456987123',
            description: 'Daily operational cash transactions',
            balance: 15000
        });

        console.log('--- BANK SEEDING COMPLETE ---');
        console.log('Target: 1 Bank Account, 1 Cash Account, 7 Connected Trusts for Pratham Foundation.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedBankDemo();
