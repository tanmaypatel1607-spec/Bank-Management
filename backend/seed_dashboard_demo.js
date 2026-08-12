const mongoose = require('mongoose');
const Donor = require('./donorModel');
const Donation = require('./donationModel');
const Transaction = require('./transactionModel');
const Account = require('./accountModel');
const Trust = require('./trustModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Demo Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedDemoData = async () => {
    try {
        console.log('Clearing existing dashboard data...');
        // We preserve users and roles but clear financial data to sync the dashboard
        await Transaction.deleteMany({});
        await Donation.deleteMany({});
        await Donor.deleteMany({});
        
        // 1. Get or Create a Demo Trust and Account
        let trust = await Trust.findOne({ name: 'Pratham Education Foundation' });
        if (!trust) {
            trust = await Trust.create({
                name: 'Pratham Education Foundation',
                registrationNumber: 'REG123456',
                address: 'Main Office, Mumbai',
                contactPerson: 'Tanmay Patel',
                email: 'pratham@example.com',
                phone: '9876543210'
            });
        }

        let account = await Account.findOne({ trustId: trust._id });
        if (!account) {
            account = await Account.create({
                trustId: trust._id,
                name: 'Main Ledger Account',
                type: 'Bank',
                accountNumber: 'ACC001',
                balance: 90400, // Target Balance
            });
        } else {
            account.balance = 90400;
            await account.save();
        }

        console.log('Creating 440 Donors...');
        const donors = [];
        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 15);
        const ninetyDaysAgo = new Date(); ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 45);
        const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

        // Seed 45 New Donors
        for (let i = 0; i < 45; i++) {
            donors.push({
                name: `New Donor ${i+1}`,
                email: `new${i+1}@example.com`,
                phone: `90000000${i.toString().padStart(2, '0')}`,
                pan: `PANNEW${i.toString().padStart(4, '0')}X`,
                type: 'General',
                category: 'Individual',
                totalContribution: 0,
                createdAt: thirtyDaysAgo
            });
        }

        // Seed 320 Active Donors (Total 440 - 75 Lapsed - 45 New = 320 Active)
        for (let i = 0; i < 320; i++) {
            donors.push({
                name: i === 0 ? 'John Smith' : `Active Donor ${i}`,
                email: i === 0 ? 'john.smith@example.com' : `active${i}@example.com`,
                phone: i === 0 ? '9820098200' : `9100000${i.toString().padStart(3, '0')}`,
                pan: i === 0 ? 'ABCDE1234F' : `PANACT${i.toString().padStart(4, '0')}Z`,
                type: 'General',
                category: 'Individual',
                totalContribution: i === 0 ? 5000 : 500,
                createdAt: ninetyDaysAgo
            });
        }

        // Seed 75 Lapsed Donors
        for (let i = 0; i < 75; i++) {
            donors.push({
                name: `Lapsed Donor ${i+1}`,
                email: `lapsed${i+1}@example.com`,
                phone: `9200000${i.toString().padStart(3, '0')}`,
                pan: `PANLAP${i.toString().padStart(4, '0')}Y`,
                type: 'General',
                category: 'Individual',
                totalContribution: 100,
                createdAt: sixMonthsAgo
            });
        }

        const createdDonors = await Donor.insertMany(donors);
        const johnSmith = createdDonors.find(d => d.name === 'John Smith');

        console.log('Seeding Income Transactions (Target: ₹2.5L)...');
        // Total Income: 250,000
        // John Smith: 5,000
        // Remaining: 245,000 distributed over 5 months
        
        const incomeDates = [
            new Date(2026, 3, 25), // Apr
            new Date(2026, 2, 15), // Mar
            new Date(2026, 1, 10), // Feb
            new Date(2026, 0, 5),  // Jan
            new Date(2025, 11, 20) // Dec
        ];

        // Specific transaction for screenshot
        await Transaction.create({
            accountId: account._id,
            trustId: trust._id,
            type: 'Credit',
            amount: 5000,
            referenceModel: 'Donation',
            description: 'DONATION JOHN SMITH',
            date: new Date(2026, 3, 25),
            status: 'Completed'
        });

        // Distribute remaining 245,000
        for (let d of incomeDates) {
            await Transaction.create({
                accountId: account._id,
                trustId: trust._id,
                type: 'Credit',
                amount: 49000,
                referenceModel: 'Manual',
                description: 'Bulk Donation Inflow',
                date: d,
                status: 'Completed'
            });
        }

        console.log('Seeding Expense Transactions (Target: ₹1.4L)...');
        // Total Expenses: 140,000
        // Office Supplies: 850
        // Remaining: 139,150
        
        await Transaction.create({
            accountId: account._id,
            trustId: trust._id,
            type: 'Debit',
            amount: 850,
            referenceModel: 'Expense',
            description: 'OFFICE SUPPLIES',
            date: new Date(2026, 3, 22),
            status: 'Completed'
        });

        // Distribute remaining 139,150 + 19,600 (to match 90.4k balance)
        const totalDebit = 140000 + 19600; 
        const remainingDebit = totalDebit - 850;

        for (let d of incomeDates) {
            await Transaction.create({
                accountId: account._id,
                trustId: trust._id,
                type: 'Debit',
                amount: Math.floor(remainingDebit / 5),
                referenceModel: 'Expense',
                description: 'Operational Expenditure',
                date: d,
                status: 'Completed'
            });
        }

        console.log('--- DEMO SEEDING COMPLETE ---');
        console.log('Dashboard should now show:');
        console.log('Income: ₹2.5L');
        console.log('Expenses: ₹1.4L Approx');
        console.log('Balance: ₹90.4k Approx');
        console.log('Donors: 440 (320 Active, 75 Lapsed, 45 New)');
        
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedDemoData();
