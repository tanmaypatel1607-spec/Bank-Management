const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Account = require('./accountModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Trust Restoration...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const restoreTrusts = async () => {
    try {
        const trustsToRestore = ['Prachi', 'Tannu', 'uuj'];
        
        console.log(`Restoring trusts: ${trustsToRestore.join(', ')}...`);

        for (const name of trustsToRestore) {
            // 1. Re-create the Trust
            let trust = await Trust.findOne({ name });
            if (!trust) {
                trust = await Trust.create({ name });
                console.log(`Restored Trust: ${name}`);
            }

            // 2. Re-create a default account for each so they are usable
            let account = await Account.findOne({ trustId: trust._id });
            if (!account) {
                await Account.create({
                    trustId: trust._id,
                    name: `${name} Main Account`,
                    type: 'Bank',
                    balance: 0
                });
                console.log(`Created default account for: ${name}`);
            }
        }

        console.log('--- ✅ RESTORATION COMPLETE ---');
        console.log(`The trusts [${trustsToRestore.join(', ')}] are back in your system.`);
        process.exit(0);
    } catch (error) {
        console.error('Restoration failed:', error);
        process.exit(1);
    }
};

restoreTrusts();
