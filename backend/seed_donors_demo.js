const mongoose = require('mongoose');
const Donor = require('./donorModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Donor Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedDonorsDemo = async () => {
    try {
        console.log('Deleting existing donor data...');
        await Donor.deleteMany({});
        
        const demoDonors = [
            {
                name: 'Mahi Patel',
                email: 'mahi@gmail.com',
                phone: '9090909090',
                pan: 'AAATA2468P',
                type: 'Member',
                category: 'Individual',
                totalContribution: 0
            },
            {
                name: 'Nishtha Patel',
                email: 'nish@gmail.com',
                phone: '9123456789',
                pan: 'AACTT1122K',
                type: 'Member',
                category: 'Individual',
                totalContribution: 0
            },
            {
                name: 'Patel Organization',
                email: 'info@patel.org',
                phone: '9876543210',
                pan: 'AAATP1234A',
                type: 'Sponsor',
                category: 'Organization',
                totalContribution: 0
            },
            {
                name: 'Tanmay patel',
                email: 'tpatel@gmail.com',
                phone: '7463289397',
                pan: 'ASDQ32342P',
                type: 'General',
                category: 'Individual',
                totalContribution: 0
            },
            {
                name: 'Riya patel',
                email: 'rpatel@gmail.com',
                phone: '123456789',
                pan: 'AA23456M',
                type: 'General',
                category: 'Individual',
                totalContribution: 0
            },
            {
                name: 'PRACHI PATEL',
                email: 'prachi@gmail.com',
                phone: '9904026273',
                pan: 'ABCD3232456',
                type: 'Sponsor',
                category: 'Individual',
                totalContribution: 0
            },
            {
                name: 'Infosys Ltd',
                email: 'investors@infosys.com',
                phone: '08020520261',
                pan: 'AAAI18881L',
                type: 'Sponsor',
                category: 'Organization',
                totalContribution: 0
            },
            {
                name: 'Tata Consultancy Services (TCS)',
                email: 'investor.relations@tcs.com',
                phone: '02267789999',
                pan: 'AACM8581L',
                type: 'Sponsor',
                category: 'Organization',
                totalContribution: 0
            },
            {
                name: 'Pankil Patel',
                email: 'prpatel@gmail.com',
                phone: '1234567889',
                pan: 'HP12345P9123',
                type: 'Member',
                category: 'Individual',
                totalContribution: 0
            }
        ];

        console.log('Injecting 9 demo donors...');
        await Donor.insertMany(demoDonors);

        console.log('--- DONOR SEEDING COMPLETE ---');
        console.log('Database now contains exactly 9 donors from the screenshot.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedDonorsDemo();
