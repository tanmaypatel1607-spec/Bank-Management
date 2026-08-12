const mongoose = require('mongoose');
const userModel = require('./usermodal');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to DB');
        const tannuId = '69b0f9995f82454ce67af461';
        const result = await userModel.updateMany(
            { $or: [{ trustId: null }, { trustId: { $exists: false } }] },
            { $set: { trustId: tannuId } }
        );
        console.log(`Updated ${result.modifiedCount} users to Tannu trust.`);
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
