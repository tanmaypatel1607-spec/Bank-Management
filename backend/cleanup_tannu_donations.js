const mongoose = require('mongoose');
const Donor = require('./donorModel');
const Donation = require('./donationModel');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');

        const donor = await Donor.findOne({ email: 'test12@gmail.com' });
        if (!donor) {
            console.log('Donor tannu patel not found');
            process.exit(1);
        }

        console.log(`Cleaning up donations for ${donor.name}...`);

        // Delete all "Manual Adjustment" entries
        const deleteResult = await Donation.deleteMany({
            donorId: donor._id,
            purpose: 'Manual Adjustment'
        });
        console.log(`Deleted ${deleteResult.deletedCount} adjustment entries.`);

        // Recalculate sum from remaining "Completed" donations
        const donations = await Donation.find({ donorId: donor._id, status: 'Completed' });
        const calculatedSum = donations.reduce((sum, d) => sum + d.amount, 0);

        console.log(`Updating ${donor.name} total: ₹${donor.totalContribution} -> ₹${calculatedSum}`);
        await Donor.findByIdAndUpdate(donor._id, { totalContribution: calculatedSum });

        console.log('Cleanup and sync completed successfully.');
        process.exit(0);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });
