const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Transaction = require('./transactionModel');
const Account = require('./accountModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Restored Trust Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedRestoredIncome = async () => {
    try {
        console.log('Clearing existing income transactions to rebuild clean state...');
        await Transaction.deleteMany({ referenceModel: 'Income' });
        
        const myTrustNames = ['Parth', 'Prachi', 'Tannu', 'uuj'];
        const trusts = [];

        console.log(`Ensuring my 4 trusts exist: ${myTrustNames.join(', ')}...`);
        for (const name of myTrustNames) {
            let trust = await Trust.findOne({ name });
            if (!trust) {
                trust = await Trust.create({ name });
                console.log(`Created Trust: ${name}`);
            }
            trusts.push(trust);
        }

        const incomeRecords = [];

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
            } else {
                // Reset balance
                await Account.findByIdAndUpdate(account._id, { balance: 100000 });
            }

            // Create 2-3 records for each trust
            const trustData = [
                {
                    trustId: trust._id, accountId: account._id, type: 'Credit', referenceModel: 'Income',
                    category: 'Rent', amount: 5000 + (Math.random() * 5000), date: new Date('2026-03-25'), description: `${trust.name} - Monthly Rent`
                },
                {
                    trustId: trust._id, accountId: account._id, type: 'Credit', referenceModel: 'Income',
                    category: 'Interest', amount: 1500 + (Math.random() * 1000), date: new Date('2026-03-26'), description: `${trust.name} - Bank Interest`
                },
                {
                    trustId: trust._id, accountId: account._id, type: 'Credit', referenceModel: 'Income',
                    category: 'Other', amount: 800 + (Math.random() * 500), date: new Date('2026-04-01'), description: `${trust.name} - Misc Collection`
                }
            ];

            incomeRecords.push(...trustData);
        }

        console.log(`Injecting ${incomeRecords.length} income records across your 4 trusts...`);
        await Transaction.insertMany(incomeRecords);

        // Update balances
        for (const record of incomeRecords) {
            await Account.findByIdAndUpdate(record.accountId, { $inc: { balance: record.amount } });
        }

        console.log('--- ✅ MULTI-TRUST SEEDING COMPLETE ---');
        console.log(`Data successfully distributed for: ${myTrustNames.join(', ')}.`);
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedRestoredIncome();
