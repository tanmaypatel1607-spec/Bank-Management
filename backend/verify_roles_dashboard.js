// Verification Script: Check Roles Dashboard API
const API_URL = 'http://localhost:4000';

async function verifyRolesDashboard() {
    console.log('--- Verifying Roles Dashboard API ---');

    try {
        const res = await fetch(`${API_URL}/roles/read`);
        if (!res.ok) {
            console.log(`❌ Failed to fetch roles: ${res.status} ${res.statusText}`);
            console.log('Ensure the server is running on port 4000.');
            return;
        }

        const data = await res.json();
        console.log('✅ Successfully fetched roles data.');

        // Verify Stats
        if (data.stats) {
            console.log('✅ Dashboard Stats found:', data.stats);
            const { totalRoles, totalUsers, activeUsers, inactiveUsers } = data.stats;
            if (totalRoles !== undefined && totalUsers !== undefined && activeUsers !== undefined && inactiveUsers !== undefined) {
                console.log('✅ All required dashboard stat fields are present.');
            } else {
                console.log('❌ Dashboard stats are missing some fields.');
            }
        } else {
            console.log('❌ Dashboard stats grouping is missing.');
        }

        // Verify Roles List
        if (data.roles && data.roles.length > 0) {
            console.log(`✅ Found ${data.roles.length} roles.`);
            const sampleRole = data.roles[0];
            console.log('Sample Role Structure:', {
                role: sampleRole.role,
                userCount: sampleRole.userCount,
                activeUsersCount: sampleRole.activeUsersCount,
                inactiveUsersCount: sampleRole.inactiveUsersCount,
                isEditable: sampleRole.isEditable
            });

            const requiredFields = ['role', 'userCount', 'activeUsersCount', 'inactiveUsersCount', 'isEditable'];
            const missingFields = requiredFields.filter(field => sampleRole[field] === undefined);

            if (missingFields.length === 0) {
                console.log('✅ Role objects contain all required dashboard analytics fields.');
            } else {
                console.log('❌ Role objects are missing fields:', missingFields.join(', '));
            }
        } else {
            console.log('❌ No roles found in the response.');
        }

    } catch (error) {
        console.log(`❌ Error during verification: ${error.message}`);
        console.log('Hint: Is the backend server running?');
    }
}

verifyRolesDashboard();
