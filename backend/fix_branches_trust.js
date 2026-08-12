const mongoose = require('mongoose');
const Branch = require('./branchModel');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to DB');
        const defaultTrustId = '69b0f9995f82454ce67af461'; // Tannu
        const result = await Branch.updateMany(
            { $or: [{ trustId: null }, { trustId: { $exists: false } }] },
            { $set: { trustId: defaultTrustId } }
        );
        console.log(`Updated ${result.modifiedCount} branches to default trust.`);
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
