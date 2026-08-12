const http = require('http');

function postRequest() {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            name: "Test User",
            email: "test.user@example.com",
            role: "Admin",
            status: "Active"
        });

        const options = {
            hostname: 'localhost',
            port: 4000,
            path: '/create',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 201) {
                    console.log('PASS: User created successfully');
                    console.log('Response:', body);
                    resolve(JSON.parse(body));
                } else {
                    console.log('FAIL: Status code', res.statusCode);
                    console.log('Response:', body);
                    reject(new Error('Failed to create user'));
                }
            });
        });

        req.on('error', (e) => {
            console.error('FAIL: Setup/Connection error', e);
            reject(e);
        });

        req.write(data);
        req.end();
    });
}

async function run() {
    try {
        console.log("Testing POST /create...");
        await postRequest();
    } catch (e) {
        console.error("Test Failed");
        process.exit(1);
    }
}

run();
