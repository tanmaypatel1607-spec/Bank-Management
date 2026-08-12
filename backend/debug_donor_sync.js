const mongoose = require('mongoose');
const Donor = require('./donorModel');
const Donation = require('./donationModel');

mongoose.connect('mongodb://localhost:27017/user-management')
    .then(async () => {
        console.log('Connected to MongoDB');
        const donor = await Donor.findOne({ email: 'test12@gmail.com' });
        if (!donor) {
            console.log('Donor not found');
            process.exit(1);
        }

        console.log(`Donor: ${donor.name} (${donor.email})`);
        console.log(`Current Total Contribution in Donor record: ₹${donor.totalContribution}`);

        const donations = await Donation.find({ donorId: donor._id });
        console.log('\n--- Donations ---');
        let calculatedSum = 0;
        donations.forEach(d => {
            console.log(`Receipt: ${d.receiptNumber}, Amount: ₹${d.amount}, Status: ${d.status}`);
            if (d.status === 'Completed') {
                calculatedSum += d.amount;
            }
        });
        console.log('-----------------');
        console.log(`Calculated Sum of Completed Donations: ₹${calculatedSum}`);

        if (calculatedSum !== donor.totalContribution) {
            console.log('\nDISCREPANCY FOUND!');
        } else {
            console.log('\nNo discrepancy found between donor total and donation sum.');
        }

        process.exit(0);
    })
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });
