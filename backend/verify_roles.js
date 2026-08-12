const API_URL = 'http://localhost:4000';

async function verifyRoles() {
    console.log('--- Verifying Roles API ---');

    try {
        // 1. Create a Role
        console.log('1. Creating a new role...');
        const createRes = await fetch(`${API_URL}/roles/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test Role',
                status: 'Active',
                description: 'This is a test role'
            })
        });
        const createdRole = await createRes.json();
        console.log('   Success:', createdRole);
        const roleId = createdRole._id;

        if (!roleId) throw new Error('Role ID not returned');

        // 2. Read Roles
        console.log('2. fetching roles...');
        const readRes = await fetch(`${API_URL}/roles/read`);
        const readData = await readRes.json();
        console.log(`   Fetched ${readData.roles.length} roles.`);
        const found = readData.roles.some(r => r._id === roleId);
        console.log(`   Newly created role found in list: ${found}`);

        // 3. Update Role
        console.log('3. Updating role...');
        const updateRes = await fetch(`${API_URL}/roles/${roleId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Updated Test Role',
                status: 'Inactive'
            })
        });
        const updatedRoleResult = await updateRes.json();
        console.log('   Success:', updatedRoleResult);

        // 4. Delete Role
        console.log('4. Deleting role...');
        const deleteRes = await fetch(`${API_URL}/roles/${roleId}`, {
            method: 'DELETE'
        });
        const deletedRoleResult = await deleteRes.json();
        console.log('   Success:', deletedRoleResult);

        // 5. Verify Deletion
        console.log('5. Verifying deletion...');
        const readRes2 = await fetch(`${API_URL}/roles/read`);
        const readData2 = await readRes2.json();
        const found2 = readData2.roles.some(r => r._id === roleId);
        console.log(`   Role still exists: ${found2}`);

    } catch (error) {
        console.error('   FAILED:', error);
    }
}

verifyRoles();
