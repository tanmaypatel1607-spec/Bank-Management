const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Transaction = require('./transactionModel');
const Account = require('./accountModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Income Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedIncomeDemo = async () => {
    try {
        console.log('Clearing existing income transactions...');
        await Transaction.deleteMany({ referenceModel: 'Income' });
        
        // 1. Get or Create the "Parth" Trust (to match user selection)
        let trust = await Trust.findOne({ name: 'Parth' });
        if (!trust) {
            trust = await Trust.create({ name: 'Parth' });
            console.log('Created Parth Trust');
        }

        // 2. Get an Account for Parth
        let account = await Account.findOne({ trustId: trust._id });
        if (!account) {
            account = await Account.create({
                trustId: trust._id,
                name: 'Parth Main Account',
                type: 'Bank',
                balance: 100000
            });
        }

        // 3. Create 6 Income Transactions totaling ₹62,520 for Parth
        const incomeRecords = [
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Rent',
                amount: 50000,
                date: new Date('2026-03-18'),
                description: 'Monthly office rent collection'
            },
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Other',
                amount: 5000,
                date: new Date('2026-03-20'),
                description: 'Scrap sale'
            },
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Other',
                amount: 3500,
                date: new Date('2026-03-22'),
                description: 'Refund from supplier'
            },
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Other',
                amount: 2500,
                date: new Date('2026-03-24'),
                description: 'Service fees'
            },
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Other',
                amount: 1000,
                date: new Date('2026-03-25'),
                description: 'Penalty charges'
            },
            {
                trustId: trust._id,
                accountId: account._id,
                type: 'Credit',
                referenceModel: 'Income',
                category: 'Other',
                amount: 520,
                date: new Date('2026-03-26'),
                description: 'Miscellaneous'
            }
        ];

        console.log('Injecting 6 income records for Parth...');
        await Transaction.insertMany(incomeRecords);

        // Reset Account Balance
        await Account.findByIdAndUpdate(account._id, { balance: 100000 });
        const totalIncome = 62520;
        await Account.findByIdAndUpdate(account._id, { $inc: { balance: totalIncome } });

        console.log('--- INCOME SEEDING COMPLETE FOR PARTH ---');
        console.log('Target: 6 Transactions, Total: ₹62,520.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedIncomeDemo();
