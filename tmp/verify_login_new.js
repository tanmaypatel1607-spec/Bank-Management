
const API_URL = 'http://localhost:4000/users/login';

async function testLogin() {
    const testCases = [
        {
            name: "Valid Login",
            data: {
                username: "test",
                email: "test12@gmail.com",
                role: "Super Admin",
                password: "test123"
            },
            expectedStatus: 200
        },
        {
            name: "Missing Role",
            data: {
                username: "test",
                email: "test12@gmail.com",
                password: "test123"
            },
            expectedStatus: 404
        },
        {
            name: "Wrong Password",
            data: {
                username: "test",
                email: "test12@gmail.com",
                role: "Super Admin",
                password: "wrongpassword"
            },
            expectedStatus: 401
        }
    ];

    for (const test of testCases) {
        try {
            console.log(`Testing: ${test.name}...`);
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(test.data)
            });
            const data = await response.json();
            console.log(`Result: ${response.status} ${JSON.stringify(data)}`);
            if (response.status === test.expectedStatus) {
                console.log("PASS");
            } else {
                console.log(`FAIL: Expected ${test.expectedStatus}, got ${response.status}`);
            }
        } catch (error) {
            console.log(`Error: ${error.message}`);
        }
        console.log('-------------------');
    }
}

testLogin();
