const mongoose = require('mongoose');
const Role = require('./roleModal');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => {
        console.error('Could not connect to MongoDB', err);
        process.exit(1);
    });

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
    },
    {
        id: 3,
        role: "Auditor",
        status: "Active",
        description: "Can view reports and export data",
        permissions: modules.map(m => ({ 
            module: m, 
            view: true, 
            add: false, 
            edit: false, 
            delete: false 
        }))
    },
    {
        id: 4,
        role: "Committee Member",
        status: "Active",
        description: "Can view reports and manage local committee content",
        permissions: modules.map(m => ({ 
            module: m, 
            view: ['Reports Access', 'Donor Management', 'Donation Management'].includes(m), 
            add: false, 
            edit: false, 
            delete: false 
        }))
    }
];

const seedDB = async () => {
    try {
        await Role.deleteMany({}); // Clear existing roles
        console.log('Cleared existing roles');

        await Role.insertMany(roles);
        console.log('Seeded roles successfully');
    } catch (error) {
        console.error('Error seeding roles:', error);
    } finally {
        mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seedDB();
