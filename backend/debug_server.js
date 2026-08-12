const API_URL = 'http://localhost:4000';

async function diagnose() {
    console.log('--- Diagnostic Start ---');

    // 1. Check Existing Users Route (Should work if server is running)
    try {
        console.log('Checking /read (Users)...');
        const res = await fetch(`${API_URL}/read?limit=1`);
        if (res.ok) {
            console.log('Users route accessible.');
        } else {
            console.log(` Users route returned status: ${res.status}`);
        }
    } catch (e) {
        console.log(` Failed to connect to /read: ${e.message}`);
    }

    // 2. Check New Roles Route (Should work ONLY if new code is loaded)
    try {
        console.log('Checking /roles/read (Roles)...');
        const res = await fetch(`${API_URL}/roles/read?limit=1`);
        if (res.ok) {
            // Check if it's actually JSON
            const type = res.headers.get('content-type');
            if (type && type.includes('application/json')) {
                console.log('Roles route accessible and returning JSON.');
            } else {
                const text = await res.text();
                console.log(` Roles route returned non-JSON (${type}). Body start: ${text.substring(0, 50)}...`);
            }
        } else {
            console.log(`  Roles route returned status: ${res.status}`);
            if (res.status === 404) {
                console.log('   -> This confirms the new routes are NOT loaded yet.');
            }
        }
    } catch (e) {
        console.log(` Failed to connect to /roles/read: ${e.message}`);
    }
}

diagnose();
