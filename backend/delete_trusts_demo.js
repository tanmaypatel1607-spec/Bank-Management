const mongoose = require('mongoose');
const Trust = require('./trustModel');
const Account = require('./accountModel');
const Donation = require('./donationModel');
const Transaction = require('./transactionModel');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        const targetNames = ['Pratham Education Foundation', 'Supporting Trust 5', 'Supporting Trust 6'];
        const trusts = await Trust.find({ name: { $in: targetNames } });
        const ids = trusts.map(t => t._id);

        if (ids.length === 0) {
            console.log('No matching trusts found.');
            process.exit(0);
        }

        console.log(`Found ${ids.length} trusts to delete IDs:`, ids);

        const transDeleted = await Transaction.deleteMany({ trustId: { $in: ids } });
        const donsDeleted = await Donation.deleteMany({ trustId: { $in: ids } });
        const accsDeleted = await Account.deleteMany({ trustId: { $in: ids } });
        const trustsDeleted = await Trust.deleteMany({ _id: { $in: ids } });

        console.log('--- CLEANUP COMPLETE ---');
        console.log(`Transactions deleted: ${transDeleted.deletedCount}`);
        console.log(`Donations deleted: ${donsDeleted.deletedCount}`);
        console.log(`Accounts deleted: ${accsDeleted.deletedCount}`);
        console.log(`Trusts deleted: ${trustsDeleted.deletedCount}`);

        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
