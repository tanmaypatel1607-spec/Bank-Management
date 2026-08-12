const http = require('http');

function getRequest(path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4000,
            path: path,
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    resolve(JSON.parse(body));
                } else reject(new Error(`Failed with status ${res.statusCode}`));
            });
        });
        req.end();
    });
}

async function run() {
    try {
        console.log("Testing Search (query: 'admin')...");
        const searchRes = await getRequest('/read?search=admin');
        const hasMatch = searchRes.users.some(u =>
            u.role.toLowerCase().includes('admin') ||
            u.name.toLowerCase().includes('admin') ||
            u.email.toLowerCase().includes('admin')
        );
        if (hasMatch && searchRes.users.length > 0) {
            console.log("PASS: Search returned relevant results");
        } else {
            console.log("FAIL: Search returned no relevant results or empty list");
        }

        console.log("Testing Sort (sortBy: 'name', order: 'desc')...");
        const sortRes = await getRequest('/read?sortBy=name&order=desc');
        const names = sortRes.users.map(u => u.name);
        const sortedNames = [...names].sort((a, b) => b.localeCompare(a));

        if (JSON.stringify(names) === JSON.stringify(sortedNames)) {
            console.log("PASS: Users sorted correctly (descending by name)");
        } else {
            console.log("FAIL: Sorting incorrect");
            console.log("Expected:", sortedNames);
            console.log("Received:", names);
        }

    } catch (e) {
        console.error("Test Failed", e);
    }
}
run();
