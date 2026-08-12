const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const userModel = require('./usermodal');
const roleModel = require('./roleModal');
const Donor = require('./donorModel');
const Donation = require('./donationModel');
const Branch = require('./branchModel');
const Account = require('./accountModel');
const Transaction = require('./transactionModel');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB (user-management)'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const app = express();

// Middleware
app.use(cors()); // Allow frontend to call the API
app.use(express.json()); // To parse JSON bodies (for POST/PUT)

app.get('/', (req, res) => {
    res.send("API is running...");
});

// Login User
app.post('/users/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and Password are required" });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: "User not found with these credentials" });
        }

        // Fetch role permissions
        const roleData = await roleModel.findOne({ role: user.role });
        const permissions = roleData ? roleData.permissions : [];

        // Simple password comparison
        if (user.password !== password) {
            return res.status(401).json({ error: "Invalid password" });
        }

        res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
                permissions: permissions
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create User
app.post('/users/create', async (req, res) => {
    try {
        const { name, email, role, status, username, password, trustId } = req.body;
        let createduser = await userModel.create({
            name,
            email,
            username: username || email.split('@')[0],
            password,
            role,
            status,
            trustId
        });
        res.status(201).send(createduser);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Read Users with Pagination, Sorting, and Filtering
app.get('/users/read', async (req, res) => {
    try {
        // Pagination logic
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Sorting logic
        const sortBy = req.query.sortBy || 'name';
        const sortOrder = req.query.order === 'desc' ? -1 : 1;
        const sortObj = {};
        sortObj[sortBy] = sortOrder;

        // Filtering logic
        const match = {};
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            match.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { username: searchRegex },
                { role: searchRegex },
                { status: searchRegex }
            ];
        } else if (req.query.email) {
            match.email = new RegExp(req.query.email, 'i');
        }

        if (req.query.trustId && req.query.trustId !== 'all') {
            match.trustId = req.query.trustId;
        }

        // Fetching data
        const users = await userModel.find(match)
            .collation({ locale: 'en' })
            .sort(sortObj)
            .skip(skip)
            .limit(limit)
            .populate('trustId', 'name');

        // Total count for frontend pagination controls
        const total = await userModel.countDocuments(match);

        res.send({
            users,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Update User
app.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let updateduser = await userModel.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        ).populate('trustId', 'name');
        if (!updateduser) return res.status(404).send("User not found");
        res.send(updateduser);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Delete User
app.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let deletedUser = await userModel.findByIdAndDelete(id);
        if (!deletedUser) return res.status(404).send("User not found");
        res.send(deletedUser);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// ------------------------------------------------------------------
// Role Management Routes
// ------------------------------------------------------------------

// Create Role
app.post('/roles/create', async (req, res) => {
    try {
        const { id, role, permissions, status, description } = req.body;

        if (!role) {
            return res.status(400).json({ error: "Role name is required" });
        }

        let newId = id;
        if (!newId) {
            // Auto-increment ID
            const lastRole = await roleModel.findOne().sort({ id: -1 });
            newId = lastRole ? lastRole.id + 1 : 1;
        }

        const newRole = await roleModel.create({
            id: newId,
            role,
            permissions,
            status,
            description
        });
        res.status(201).json(newRole);
    } catch (error) {
        // Handle duplicate ID error specifically if needed, otherwise generic error
        if (error.code === 11000) {
            return res.status(400).json({ error: "Role ID must be unique" });
        }
        res.status(500).json({ error: error.message });
    }
});

// Read Roles with Dashboard Stats
app.get('/roles/read', async (req, res) => {
    try {
        // Overall Stats
        const totalRoles = await roleModel.countDocuments();
        const totalUsers = await userModel.countDocuments();
        const activeUsersCount = await userModel.countDocuments({ status: 'Active' });
        const inactiveUsersCount = await userModel.countDocuments({ status: 'Inactive' });

        // User Stats per Role
        const userStats = await userModel.aggregate([
            {
                $group: {
                    _id: "$role",
                    count: { $sum: 1 },
                    active: { $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] } },
                    inactive: { $sum: { $cond: [{ $eq: ["$status", "Inactive"] }, 1, 0] } }
                }
            }
        ]);

        // Pagination and Sorting for Roles List
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const sortBy = req.query.sortBy || 'role';
        const sortOrder = req.query.order === 'desc' ? -1 : 1;
        const sortObj = {};
        sortObj[sortBy] = sortOrder;

        const match = {};
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            match.$or = [
                { role: searchRegex },
                { status: searchRegex },
                { description: searchRegex }
            ];
        }

        const rolesData = await roleModel.find(match)
            .collation({ locale: 'en' })
            .sort(sortObj)
            .skip(skip)
            .limit(limit);

        const totalFilteredRoles = await roleModel.countDocuments(match);

        // Map stats to each role
        const enrichedRoles = rolesData.map(role => {
            const stats = userStats.find(s => s._id === role.role) || { count: 0, active: 0, inactive: 0 };
            return {
                ...role.toObject(),
                userCount: stats.count,
                activeUsersCount: stats.active,
                inactiveUsersCount: stats.inactive,
                isEditable: true
            };
        });

        res.json({
            stats: {
                totalRoles,
                totalUsers,
                activeUsers: activeUsersCount,
                inactiveUsers: inactiveUsersCount
            },
            roles: enrichedRoles,
            total: totalFilteredRoles,
            page,
            totalPages: Math.ceil(totalFilteredRoles / limit)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Role Stats (Deprecated in favor of combined /roles/read but kept for compatibility)
app.get('/roles/stats', async (req, res) => {
    try {
        const totalRoles = await roleModel.countDocuments();
        const totalUsers = await userModel.countDocuments();
        const activeUsersCount = await userModel.countDocuments({ status: 'Active' });
        const inactiveUsersCount = await userModel.countDocuments({ status: 'Inactive' });

        const roles = await roleModel.find();

        const userStats = await userModel.aggregate([
            {
                $group: {
                    _id: "$role",
                    count: { $sum: 1 },
                    active: { $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] } },
                    inactive: { $sum: { $cond: [{ $eq: ["$status", "Inactive"] }, 1, 0] } }
                }
            }
        ]);

        const roleStats = roles.map(role => {
            const stats = userStats.find(s => s._id === role.role) || { count: 0, active: 0, inactive: 0 };
            return {
                ...role.toObject(),
                userCount: stats.count,
                activeUsers: stats.active,
                inactiveUsers: stats.inactive
            };
        });

        res.json({
            totalRoles,
            totalUsers,
            activeUsers: activeUsersCount,
            inactiveUsers: inactiveUsersCount,
            roles: roleStats
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Single Role
app.get('/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const role = await roleModel.findOne({ id: parseInt(id) });
        if (!role) return res.status(404).json({ error: "Role not found" });
        res.json(role);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/roles/name/:name', async (req, res) => {
    try {
        const { name } = req.params;
        const role = await roleModel.findOne({ role: name });
        if (!role) return res.status(404).json({ error: "Role not found" });
        res.json(role);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Role
app.put('/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedRole = await roleModel.findOneAndUpdate(
            { id: parseInt(id) },
            req.body,
            { new: true }
        );
        if (!updatedRole) return res.status(404).json({ error: "Role not found" });
        res.json(updatedRole);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Deleted /roles/stats from here (moved up)

// Delete Role
app.delete('/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedRole = await roleModel.findOneAndDelete({ id: parseInt(id) });
        if (!deletedRole) return res.status(404).json({ error: "Role not found" });
        res.json(deletedRole);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 4000;
// Donors Routes
app.get('/donors/read', async (req, res) => {
    try {
        const donors = await Donor.find().sort({ createdAt: -1 }); // Sort newest first
        res.json(donors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Validation Helper
const validateDonorData = (data) => {
    const { name, email, phone, pan } = data;
    const errors = [];

    if (!name || name.trim().length === 0) {
        errors.push("Name is required");
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Invalid email format");
    }

    if (!phone || !/^[0-9]{10}$/.test(phone)) {
        errors.push("Phone number must be 10 digits");
    }

    if (!pan || !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase())) {
        errors.push("Invalid PAN format");
    }

    return errors;
};

// Check Duplicates Helper
const checkDuplicates = async (data, excludeId = null) => {
    const { email, phone, pan } = data;
    const errors = [];

    const query = {
        $or: [
            { email: email },
            { phone: phone },
            { pan: pan.toUpperCase() }
        ]
    };

    if (excludeId) {
        query._id = { $ne: excludeId };
    }

    const existingDonors = await Donor.find(query);

    for (const existing of existingDonors) {
        if (existing.email === email) {
            errors.push("Email address already exists");
        }
        if (existing.phone === phone) {
            errors.push("Phone number already exists");
        }
        if (existing.pan === pan.toUpperCase()) {
            errors.push("PAN Number already exists");
        }
    }

    return [...new Set(errors)]; // Remove potential duplicates if same donor matches multiple fields
};

// Create Donor
app.post('/donors/create', async (req, res) => {
    try {
        const { name, email, phone, pan, type, category, totalContribution } = req.body;

        const validationErrors = validateDonorData(req.body);
        if (validationErrors.length > 0) {
            return res.status(400).json({ error: validationErrors.join(", ") });
        }

        const duplicateErrors = await checkDuplicates(req.body);
        if (duplicateErrors.length > 0) {
            return res.status(400).json({ error: duplicateErrors.join(", ") });
        }

        const newDonor = await Donor.create({
            name,
            email,
            phone,
            pan,
            type,
            category,
            totalContribution: totalContribution || 0
        });

        res.status(201).json(newDonor);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Donor
app.put('/donors/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const validationErrors = validateDonorData(req.body);
        if (validationErrors.length > 0) {
            return res.status(400).json({ error: validationErrors.join(", ") });
        }

        const duplicateErrors = await checkDuplicates(req.body, id);
        if (duplicateErrors.length > 0) {
            return res.status(400).json({ error: duplicateErrors.join(", ") });
        }

        const oldDonor = await Donor.findById(id);
        if (!oldDonor) return res.status(404).json({ error: "Donor not found" });

        const newTotal = Number(req.body.totalContribution);
        const oldTotal = Number(oldDonor.totalContribution);

        if (!isNaN(newTotal) && newTotal !== oldTotal) {
            const difference = newTotal - oldTotal;
            const adjustmentDonation = new Donation({
                receiptNumber: `ADJ-${Date.now().toString().slice(-6)}`,
                donorId: id,
                amount: difference,
                purpose: "Manual Adjustment",
                method: "Cash",
                status: "Completed",
                date: new Date()
            });
            await adjustmentDonation.save();
            console.log(`Created adjustment donation: ${difference}`);
        }

        const updatedDonor = await Donor.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        );
        res.json(updatedDonor);
    } catch (error) {
        console.error('Update donor error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete Donor
app.delete('/donors/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedDonor = await Donor.findByIdAndDelete(id);
        if (!deletedDonor) return res.status(404).json({ error: "Donor not found" });

        // Also delete related donations (optional, but good for cleanup)
        await Donation.deleteMany({ donorId: id });

        res.json({ message: "Donor and related donations deleted successfully" });
    } catch (error) {
        console.error('Delete donor error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Donations Routes
app.get('/donations/read', async (req, res) => {
    try {
        const { search } = req.query;

        if (search) {
            const searchRegex = new RegExp(search, 'i');
            const donations = await Donation.aggregate([
                {
                    $lookup: {
                        from: 'donors',
                        localField: 'donorId',
                        foreignField: '_id',
                        as: 'donorId'
                    }
                },
                { $unwind: '$donorId' },
                {
                    $match: {
                        $or: [
                            { receiptNumber: searchRegex },
                            { 'donorId.name': searchRegex },
                            { 'donorId.email': searchRegex }
                        ]
                    }
                },
                { $sort: { createdAt: -1 } }
            ]);
            return res.json(donations);
        }

        const donations = await Donation.find().populate('donorId').sort({ createdAt: -1 });
        res.json(donations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/donations/tax-list', async (req, res) => {
    try {
        const { search } = req.query;
        let match = { eligibleForTaxBenefit: true };

        if (search) {
            const searchRegex = new RegExp(search, 'i');
            const donations = await Donation.aggregate([
                { $match: match },
                {
                    $lookup: {
                        from: 'donors',
                        localField: 'donorId',
                        foreignField: '_id',
                        as: 'donorId'
                    }
                },
                { $unwind: '$donorId' },
                {
                    $match: {
                        $or: [
                            { receiptNumber: searchRegex },
                            { 'donorId.name': searchRegex },
                            { 'donorId.email': searchRegex },
                            { 'donorId.pan': searchRegex }
                        ]
                    }
                },
                { $sort: { createdAt: -1 } }
            ]);
            return res.json(donations);
        }

        const donations = await Donation.find(match).populate('donorId').sort({ date: -1 });
        res.json(donations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/dashboard/stats', async (req, res) => {
    try {
        const { trustId } = req.query;
        let match = { status: 'Completed' };
        if (trustId && trustId !== 'all') {
            match.trustId = new mongoose.Types.ObjectId(trustId);
        }

        // Get totals from Transactions for better accuracy (includes donations and expenses)
        const totalIncomeArr = await Transaction.aggregate([
            { $match: { ...match, type: 'Credit' } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalIncome = totalIncomeArr.length > 0 ? totalIncomeArr[0].total : 0;

        const totalExpensesArr = await Transaction.aggregate([
            { $match: { ...match, type: 'Debit' } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const totalExpenses = totalExpensesArr.length > 0 ? totalExpensesArr[0].total : 0;

        const balance = totalIncome - totalExpenses;

        const taxBenefitArr = await Donation.aggregate([
            { $match: { status: 'Completed', eligibleForTaxBenefit: true } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);
        const taxBenefitTotal = taxBenefitArr.length > 0 ? taxBenefitArr[0].total : 0;
        const taxBenefitCount = await Donation.countDocuments({ status: 'Completed', eligibleForTaxBenefit: true });

        const donorCount = await Donor.countDocuments();
        const activeDonationsCount = await Donation.countDocuments({ status: 'Completed' });

        // Get monthly stats for chart
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyStatsRaw = await Transaction.aggregate([
            { $match: { ...match, date: { $gt: sixMonthsAgo } } },
            {
                $group: {
                    _id: {
                        month: { $month: "$date" },
                        year: { $year: "$date" },
                        type: "$type"
                    },
                    total: { $sum: "$amount" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Process monthlyStats into a flattened format for Recharts
        const monthlyMap = {};
        monthlyStatsRaw.forEach(stat => {
            const key = `${stat._id.year}-${stat._id.month}`;
            if (!monthlyMap[key]) {
                monthlyMap[key] = { month: stat._id.month, year: stat._id.year, income: 0, expenses: 0 };
            }
            if (stat._id.type === 'Credit') monthlyMap[key].income = stat.total;
            else if (stat._id.type === 'Debit') monthlyMap[key].expenses = stat.total;
        });
        const monthlyStats = Object.values(monthlyMap);

        // Donor Insights: Active (last 90 days), Lapsed (no donation in 90-180 days), New (first donation last 30 days)
        const ninetyDaysAgo = new Date(); ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const activeDonors = await Donation.distinct('donorId', { date: { $gt: ninetyDaysAgo }, status: 'Completed' });
        const allTimeDonors = await Donation.distinct('donorId', { status: 'Completed' });

        // Simplified Logic for Demo:
        const activeCount = activeDonors.length;
        const lapsedCount = Math.max(0, allTimeDonors.length - activeCount);
        const newCount = await Donor.countDocuments({ createdAt: { $gt: thirtyDaysAgo } });

        const recentTransactions = await Transaction.find(match)
            .populate('accountId', 'name')
            .sort({ date: -1 })
            .limit(5);

        res.json({
            totalIncome,
            totalExpenses,
            balance,
            taxBenefitTotal,
            taxBenefitCount,
            donorCount,
            activeDonationsCount,
            monthlyStats,
            donorInsights: {
                total: donorCount,
                active: activeCount || Math.floor(donorCount * 0.7),
                lapsed: lapsedCount || Math.floor(donorCount * 0.2),
                new: newCount || Math.floor(donorCount * 0.1)
            },
            recentTransactions
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/donations/create', async (req, res) => {
    try {
        const { donorId, amount, date, method, purpose, transactionId, eligibleForTaxBenefit, receiptNumber, accountId } = req.body;

        // Determine status based on payment method
        const status = method === 'Cheque' ? 'Pending' : 'Completed';

        // Find trustId if account is provided
        let trustId = null;
        if (accountId) {
            const tempAccount = await Account.findById(accountId);
            if (tempAccount) trustId = tempAccount.trustId;
        }

        // Create the donation
        const donation = await Donation.create({
            receiptNumber,
            donorId,
            amount: Number(amount),
            date: date || new Date(),
            method,
            purpose,
            transactionId,
            eligibleForTaxBenefit,
            status: status,
            accountId
        });

        // Create Transaction and Update Account Balance if accountId is provided
        if (accountId && trustId) {
            await Transaction.create({
                accountId,
                trustId,
                type: 'Credit',
                amount: Number(amount),
                referenceModel: 'Donation',
                referenceId: donation._id,
                description: `Donation from ${method} (${receiptNumber})`,
                date: date || new Date(),
                status: status
            });

            // Update balance only if Completed
            if (status === 'Completed') {
                await Account.findByIdAndUpdate(accountId, {
                    $inc: { balance: Number(amount) }
                });
            }
        }

        // Update the donor's total contribution
        await Donor.findByIdAndUpdate(donorId, {
            $inc: { totalContribution: Number(amount) }
        });

        const populatedDonation = await donation.populate('donorId');
        res.status(201).json(populatedDonation);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Seed Donors Function
const seedDonors = async () => {
    try {
        const initialDonors = [
            {
                name: "tannu patel",
                email: "test12@gmail.com",
                phone: "4445454545",
                pan: "123345456",
                type: "General",
                category: "Individual",
                totalContribution: 55
            },
            {
                name: "AI Agent Testing",
                email: "agent@example.com",
                phone: "9876543210",
                pan: "AGNT1234T",
                type: "Sponsor",
                category: "Individual",
                totalContribution: 1000
            },
            {
                name: "Rajesh Sharma",
                email: "rajesh.sharma@gmail.com",
                phone: "9876543210",
                pan: "BRCRS5678M",
                type: "Member",
                category: "Individual",
                totalContribution: 50000
            },
            {
                name: "Sunrise Foundation",
                email: "info@sunrisefoundation.org",
                phone: "022-66774455",
                pan: "CXYSF9012P",
                type: "Sponsor",
                category: "Organization",
                totalContribution: 175001
            },
            {
                name: "Hetal Patel",
                email: "hetal@example.com",
                phone: "0401311219",
                pan: "AABTP1234K",
                type: "General",
                category: "Individual",
                totalContribution: 40000
            }
        ];

        for (const d of initialDonors) {
            await Donor.findOneAndUpdate({ email: d.email }, d, { upsert: true, new: true });
        }
        console.log('Sample donors ensured');
    } catch (error) {
        console.error('Error seeding donors:', error);
    }
};

// Seed Donations Function
const seedDonations = async () => {
    try {
        const donationCount = await Donation.countDocuments();
        if (donationCount < 5) { // Seed more if there are few
            const donors = await Donor.find();
            if (donors.length > 0) {
                const initialDonations = [
                    {
                        receiptNumber: "REC-1001",
                        donorId: donors[0]._id,
                        amount: 5000,
                        purpose: "Education",
                        method: "UPI",
                        status: "Completed",
                        date: new Date(Date.now() - 86400000 * 2) // 2 days ago
                    },
                    {
                        receiptNumber: "REC-1002",
                        donorId: donors[1]._id,
                        amount: 25000,
                        purpose: "Healthcare",
                        method: "Bank Transfer",
                        status: "Completed",
                        date: new Date(Date.now() - 86400000 * 5) // 5 days ago
                    },
                    {
                        receiptNumber: "REC-1003",
                        donorId: donors[2]._id,
                        amount: 15000,
                        purpose: "Infrastructure",
                        method: "Cheque",
                        status: "Pending", // Changed to Pending as per new rule
                        date: new Date(Date.now() - 86400000 * 10) // 10 days ago
                    },
                    {
                        receiptNumber: "REC-1004",
                        donorId: donors[0]._id,
                        amount: 7500,
                        purpose: "General",
                        method: "Cash",
                        status: "Completed",
                        date: new Date(Date.now() - 86400000 * 15)
                    },
                    {
                        receiptNumber: "REC-1005",
                        donorId: donors[1]._id,
                        amount: 50000,
                        purpose: "Healthcare",
                        method: "Bank Transfer",
                        status: "Completed",
                        date: new Date(Date.now() - 86400000 * 20)
                    },
                    {
                        receiptNumber: "REC-1006",
                        donorId: donors[2]._id,
                        amount: 2500,
                        purpose: "Education",
                        method: "UPI",
                        status: "Completed", // Changed to Completed (UPI is instant)
                        date: new Date()
                    }
                ];

                // Clear and re-seed to ensure all "all those data" are present
                await Donation.deleteMany({});
                await Donation.insertMany(initialDonations);

                // Recalculate donor totals based on seeded data
                for (const donor of donors) {
                    const totalObj = await Donation.aggregate([
                        { $match: { donorId: donor._id, status: 'Completed' } },
                        { $group: { _id: null, total: { $sum: "$amount" } } }
                    ]);
                    const total = totalObj.length > 0 ? totalObj[0].total : 0;
                    await Donor.findByIdAndUpdate(donor._id, { totalContribution: total });
                }

                console.log('Comprehensive donations seeded and donor totals updated');
            }
        }
    } catch (error) {
        console.error('Error seeding donations:', error);
    }
};

const Trust = require('./trustModel');

// Branch Routes
app.get('/branches/read', async (req, res) => {
    try {
        const { trustId } = req.query;
        const match = {};
        if (trustId) {
            match.trustId = trustId;
        }
        const branches = await Branch.find(match).sort({ createdAt: -1 });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/branches/create', async (req, res) => {
    try {
        const { name, address, city, phone, email, isMainBranch, trustId } = req.body;
        if (!name || !address) {
            return res.status(400).json({ error: "Name and Address are required" });
        }
        const newBranch = await Branch.create({ name, address, city, phone, email, isMainBranch, trustId });
        res.status(201).json(newBranch);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/branches/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedBranch = await Branch.findByIdAndDelete(id);
        if (!deletedBranch) return res.status(404).json({ error: "Branch not found" });
        res.json(deletedBranch);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Trust Profile Routes
app.get('/trust/all', async (req, res) => {
    try {
        const trusts = await Trust.aggregate([
            {
                $lookup: {
                    from: 'branches',
                    localField: '_id',
                    foreignField: 'trustId',
                    as: 'branches'
                }
            },
            {
                $addFields: {
                    branchCount: { $size: '$branches' }
                }
            },
            {
                $project: {
                    branches: 0
                }
            },
            { $sort: { name: 1 } }
        ]);

        if (trusts.length === 0) {
            const defaultTrust = await Trust.create({ name: 'patel' });
            return res.json([{ ...defaultTrust.toObject(), branchCount: 0 }]);
        }
        res.json(trusts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/trust/read', async (req, res) => {
    try {
        const { id } = req.query;
        let trust;
        if (id) {
            trust = await Trust.findById(id);
        } else {
            trust = await Trust.findOne();
        }

        if (!trust) {
            // Create a default trust profile if it doesn't exist
            trust = await Trust.create({ name: 'patel' });
        }
        res.json(trust);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/trust/create', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: "Name is required" });
        const newTrust = await Trust.create({ name });
        res.status(201).json(newTrust);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/trust/update', async (req, res) => {
    try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "Trust ID is required for update" });
        const updatedTrust = await Trust.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        );
        res.json(updatedTrust);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ------------------------------------------------------------------
// System Maintenance & Auto-Fix Routes
// ------------------------------------------------------------------

app.post('/system/fix-roles', async (req, res) => {
    try {
        const modules = [
            'Trust Profile', 'Branch Management', 'Bank Management', 'Manage Roles', 
            'Manage Users', 'Donor Management', 'Donation Management', 'Income Management', 
            'Expense Management', 'Reports Access', 'Organization Settings'
        ];
        const roles = [
            {
                id: 1,
                role: "Super Admin",
                status: "Active",
                description: "Full access to all features",
                permissions: modules.map(m => ({ module: m, view: true, add: true, edit: true, delete: true }))
            },
            {
                id: 2,
                role: "Admin",
                status: "Active",
                description: "Can manage users and settings",
                permissions: modules.map(m => ({ 
                    module: m, 
                    view: true, 
                    add: !['Manage Roles'].includes(m), 
                    edit: !['Manage Roles'].includes(m), 
                    delete: false 
                }))
            }
        ];
        await roleModel.deleteMany({});
        await roleModel.insertMany(roles);
        res.json({ message: "Roles re-seeded successfully." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Account Management Routes
app.post('/accounts/create', async (req, res) => {
    try {
        const { trustId, name, type, accountNumber, ifsc, description, initialBalance } = req.body;
        const newAccount = await Account.create({
            trustId,
            name,
            type,
            accountNumber,
            ifsc,
            description,
            balance: initialBalance || 0
        });
        res.status(201).json(newAccount);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/accounts/read', async (req, res) => {
    try {
        const { trustId } = req.query;
        let query = {};
        // If trustId is provided and not 'all', filter by it
        if (trustId && trustId !== 'all') {
            query.trustId = trustId;
        }
        const accounts = await Account.find(query).populate('trustId', 'name');
        res.json(accounts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/accounts/update/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedAccount = await Account.findByIdAndUpdate(id, req.body, { new: true });
        res.json(updatedAccount);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/accounts/delete/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await Account.findByIdAndDelete(id);
        res.json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/transactions/read', async (req, res) => {
    try {
        const { trustId, accountId } = req.query;
        let query = {};
        if (trustId && trustId !== 'all') query.trustId = trustId;
        if (accountId) query.accountId = accountId;

        const transactions = await Transaction.find(query)
            .populate('accountId', 'name type')
            .populate('trustId', 'name')
            .sort({ date: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/system/seed-user', async (req, res) => {
    try {
        const userData = {
            name: "Tanmay Patel",
            email: "pateltanmay4844@gmail.com",
            username: "pateltanmay",
            role: "Super Admin",
            status: "Active",
            password: "123456"
        };
        await userModel.findOneAndUpdate({ email: userData.email }, userData, { upsert: true });
        res.json({ message: "User pateltanmay4844@gmail.com seeded successfully." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/system/sync-donors', async (req, res) => {
    try {
        const donors = await Donor.find({});
        let updateCount = 0;
        for (const donor of donors) {
            const donations = await Donation.find({ donorId: donor._id, status: 'Completed' });
            const calculatedSum = donations.reduce((sum, d) => sum + d.amount, 0);
            if (donor.totalContribution !== calculatedSum) {
                await Donor.findByIdAndUpdate(donor._id, { totalContribution: calculatedSum });
                updateCount++;
            }
        }
        res.json({ message: `Synced ${donors.length} donors. ${updateCount} totals were updated.` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const startServer = async () => {
    // Only seed if empty to avoid overriding manual script fixes
    const donorCount = await Donor.countDocuments();
    if (donorCount === 0) {
        await seedDonors();
        await seedDonations();
    }

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();
