const API_BASE_URL = 'http://localhost:4000';

async function verifyStatus() {
    try {
        // First get a donorId
        const donorsRes = await fetch(`${API_BASE_URL}/donors/read`);
        const donors = await donorsRes.json();
        
        if (!donors || donors.length === 0) {
            console.error('No donors found to run test');
            return;
        }
        
        const donorId = donors[0]._id;

        const testCases = [
            { method: 'Cash', expectedStatus: 'Completed' },
            { method: 'Bank Transfer', expectedStatus: 'Completed' },
            { method: 'UPI', expectedStatus: 'Completed' },
            { method: 'Cheque', expectedStatus: 'Pending' }
        ];

        for (const test of testCases) {
            console.log(`Testing method: ${test.method}...`);
            const res = await fetch(`${API_BASE_URL}/donations/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    donorId,
                    amount: 10,
                    method: test.method,
                    purpose: 'Test',
                    receiptNumber: `TEST-${Date.now().toString().slice(-6)}-${test.method.slice(0, 3)}`
                })
            });

            const data = await res.json();

            if (data.status === test.expectedStatus) {
                console.log(`✅ Success: ${test.method} -> ${data.status}`);
            } else {
                console.error(`❌ Failure: ${test.method} -> Expected ${test.expectedStatus}, got ${data.status}`);
            }
        }

    } catch (error) {
        console.error('Verification failed:', error.message);
    }
}

verifyStatus();
