const mongoose = require('mongoose');
const userModel = require('./usermodal');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/user-management')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const API_URL = 'http://localhost:4000';

const usersToCreate = [
    { name: "Super Admin User", email: "superadmin@example.com", role: "Super Admin", status: "Active", password: "password123" },
    { name: "Admin User", email: "admin@example.com", role: "Admin", status: "Active", password: "password123" },
    { name: "Auditor User", email: "auditor@example.com", role: "Auditor", status: "Active", password: "password123" },
    { name: "Committee Member", email: "committee@example.com", role: "Committee Member", status: "Active", password: "password123" }
];

async function seedAndVerify() {
    try {
        console.log("--- Seeding Users ---");
        for (const user of usersToCreate) {
            // Check if user exists
            const existing = await userModel.findOne({ email: user.email });
            if (!existing) {
                await userModel.create(user);
                console.log(`Created user: ${user.name} (${user.role})`);
            } else {
                console.log(`User already exists: ${user.name}`);
            }
        }

        console.log("\n--- Verifying Login ---");
        try {
            const loginRes = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: "superadmin@example.com",
                    password: "password123"
                })
            });

            const loginData = await loginRes.json();

            if (loginRes.ok) {
                console.log("Login Successful:", loginData);
                if (loginData.user && loginData.user.role === 'Super Admin') {
                    console.log("SUCCESS: Role verification passed for Super Admin.");
                } else {
                    console.error("FAILURE: Role verification failed.");
                }
            } else {
                console.error("Login Failed:", loginData);
            }

        } catch (err) {
            console.error("Login Request Failed:", err.message);
        }

        console.log("\n--- Verifying Module Output (All Users) ---");
        const readRes = await fetch(`${API_URL}/read`);
        const readData = await readRes.json();

        const allUsers = readData.users;

        console.log("Total Users in DB:", readData.total);
        console.log("Users List:");
        if (allUsers) {
            allUsers.forEach(u => {
                console.log(`- ${u.name} | Role: ${u.role} | Status: ${u.status}`);
            });
        }

    } catch (error) {
        console.error("Script Error:", error);
    } finally {
        mongoose.connection.close();
    }
}

// Give server a moment to restart if needed, though we are running this independently
setTimeout(seedAndVerify, 1000);
