const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Transaction = require('./transactionModel');
const Account = require('./accountModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Multi-Trust Expense Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedMultiTrustExpense = async () => {
    try {
        console.log('Clearing existing expense transactions...');
        await Transaction.deleteMany({ referenceModel: 'Expense' });
        
        const myTrustNames = ['Parth', 'Prachi', 'Tannu', 'uuj'];
        const trusts = [];

        console.log(`Ensuring my 4 trusts exist: ${myTrustNames.join(', ')}...`);
        for (const name of myTrustNames) {
            let trust = await Trust.findOne({ name });
            if (!trust) {
                trust = await Trust.create({ name });
            }
            trusts.push(trust);
        }

        const expenseRecords = [];

        for (const trust of trusts) {
            // Find or Create Account for each
            let account = await Account.findOne({ trustId: trust._id });
            if (!account) {
                account = await Account.create({
                    trustId: trust._id,
                    name: `${trust.name} Main Account`,
                    type: 'Bank',
                    balance: 100000
                });
            }

            // Create 2-3 records for each trust
            const trustData = [
                {
                    trustId: trust._id, accountId: account._id, type: 'Debit', referenceModel: 'Expense',
                    category: 'Office Supplies', amount: 1200 + (Math.random() * 500), date: new Date('2026-03-25'), description: `${trust.name} - Stationary purchase`
                },
                {
                    trustId: trust._id, accountId: account._id, type: 'Debit', referenceModel: 'Expense',
                    category: 'Utilities', amount: 2500 + (Math.random() * 1000), date: new Date('2026-03-26'), description: `${trust.name} - Electricity Bill`
                },
                {
                    trustId: trust._id, accountId: account._id, type: 'Debit', referenceModel: 'Expense',
                    category: 'Travel', amount: 800 + (Math.random() * 500), date: new Date('2026-04-01'), description: `${trust.name} - Site visit`
                }
            ];

            expenseRecords.push(...trustData);
        }

        console.log(`Injecting ${expenseRecords.length} expense records across your 4 trusts...`);
        await Transaction.insertMany(expenseRecords);

        // Update balances (subtract from balance)
        for (const record of expenseRecords) {
            await Account.findByIdAndUpdate(record.accountId, { $inc: { balance: -record.amount } });
        }

        console.log('--- ✅ MULTI-TRUST EXPENSE SEEDING COMPLETE ---');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedMultiTrustExpense();
