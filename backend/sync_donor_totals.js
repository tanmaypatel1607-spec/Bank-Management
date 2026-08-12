const mongoose = require('mongoose');
const Donor = require('./donorModel');
const Donation = require('./donationModel');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        const donors = await Donor.find({});
        console.log(`Found ${donors.length} donors. Starting sync...`);

        for (const donor of donors) {
            const donations = await Donation.find({ donorId: donor._id, status: 'Completed' });
            const calculatedSum = donations.reduce((sum, d) => sum + d.amount, 0);

            if (donor.totalContribution !== calculatedSum) {
                console.log(`Updating ${donor.name}: ₹${donor.totalContribution} -> ₹${calculatedSum}`);
                await Donor.findByIdAndUpdate(donor._id, { totalContribution: calculatedSum });
            } else {
                console.log(`Skipping ${donor.name}: Total already in sync (₹${calculatedSum})`);
            }
        }

        console.log('Sync completed successfully.');
        process.exit(0);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });
