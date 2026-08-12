const http = require('http');

let userId = "";

function postRequest() {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            name: "To Be Deleted",
            email: "delete.me@example.com",
            role: "User",
            status: "Active"
        });

        const options = {
            hostname: 'localhost',
            port: 4000,
            path: '/create',
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 201) {
                    const user = JSON.parse(body);
                    userId = user._id;
                    resolve(user);
                } else reject(new Error('Setup failed: Could not create user'));
            });
        });
        req.write(data);
        req.end();
    });
}

function putRequest() {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ name: "Updated Name" });
        const options = {
            hostname: 'localhost',
            port: 4000,
            path: `/` + userId,
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }
        };
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    console.log('PASS: User Updated');
                    resolve();
                } else {
                    console.log('FAIL: Update Status', res.statusCode);
                    reject();
                }
            });
        });
        req.write(data);
        req.end();
    });
}

function deleteRequest() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4000,
            path: `/` + userId,
            method: 'DELETE'
        };
        const req = http.request(options, (res) => {
            if (res.statusCode === 200) {
                console.log('PASS: User Deleted');
                resolve();
            } else {
                console.log('FAIL: Delete Status', res.statusCode);
                reject();
            }
        });
        req.end();
    });
}

async function run() {
    try {
        await postRequest();
        console.log("Created user with ID:", userId);
        await putRequest();
        await deleteRequest();
    } catch (e) {
        console.error("Test Failed", e);
    }
}
run();
