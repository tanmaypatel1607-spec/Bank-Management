const mongoose = require('mongoose');
const Donor = require('./donorModel');
const Donation = require('./donationModel');
const Trust = require('./trustModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB for Tax Seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedTaxDemo = async () => {
    try {
        console.log('Clearing existing tax-eligible donations...');
        // We only clear tax-eligible ones for this demo to avoid wiping everything
        await Donation.deleteMany({ eligibleForTaxBenefit: true });
        
        // 1. Get Tanmay Patel
        const donor = await Donor.findOne({ name: 'Tanmay patel' });
        if (!donor) {
            console.error('Tanmay patel donor not found. Please run donor seed first.');
            process.exit(1);
        }

        // 2. Get a Trust (any)
        const trust = await Trust.findOne();
        if (!trust) {
            console.error('No trust found.');
            process.exit(1);
        }

        const taxDonations = [
            {
                donorId: donor._id,
                trustId: trust._id,
                amount: 100,
                date: new Date(),
                method: 'Cash',
                purpose: 'General',
                receiptNumber: 'REC-061463',
                status: 'Completed',
                eligibleForTaxBenefit: true
            },
            {
                donorId: donor._id,
                trustId: trust._id,
                amount: 100,
                date: new Date(),
                method: 'Cash',
                purpose: 'General',
                receiptNumber: 'REC-098845',
                status: 'Completed',
                eligibleForTaxBenefit: true
            }
        ];

        console.log('Injecting 2 tax-eligible donations...');
        await Donation.insertMany(taxDonations);

        // Update Total Contribution for donor
        const total = 200;
        await Donor.findByIdAndUpdate(donor._id, { totalContribution: total });

        console.log('--- TAX SEEDING COMPLETE ---');
        console.log('Target: 2 Donations (₹100 each), Status: Completed, Total: ₹200.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedTaxDemo();
