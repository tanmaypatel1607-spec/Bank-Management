// Verification Script: Check Roles Data


const API_URL = 'http://localhost:4001';

async function verifyRoles() {
    console.log('--- Verifying Roles Data ---');

    try {
        const res = await fetch(`${API_URL}/roles/read`);
        if (!res.ok) {
            console.log(`❌ Failed to fetch roles: ${res.status} ${res.statusText}`);
            return;
        }

        const data = await res.json();
        console.log(`✅ Fetched ${data.roles.length} roles.`);

        if (data.roles.length > 0) {
            console.log('Sample Role Data:');
            console.log(JSON.stringify(data.roles[0], null, 2));

            // Check for specific fields
            const role = data.roles[0];
            if (role.id && role.role && role.permissions && role.createdAt) {
                console.log('✅ Role data structure matches expectations (id, role, permissions, createdAt present).');
            } else {
                console.log('❌ Role data missing expected fields.');
                console.log('Fields found:', Object.keys(role));
            }
        } else {
            console.log('❌ No roles found. Seeding might have failed.');
        }

    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
}

verifyRoles();
