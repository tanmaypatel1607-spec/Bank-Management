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
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        reject(new Error(`Failed to parse response: ${body}`));
                    }
                } else reject(new Error(`Failed with status ${res.statusCode}`));
            });
        });
        req.on('error', reject);
        req.end();
    });
}

async function run() {
    try {
        console.log("Testing Donation Search (query: 'hetal')...");
        const searchRes = await getRequest('/donations/read?search=hetal');

        console.log(`Found ${searchRes.length} results.`);

        const allMatch = searchRes.every(d =>
            (d.receiptNumber && d.receiptNumber.toLowerCase().includes('hetal')) ||
            (d.donorId && d.donorId.name && d.donorId.name.toLowerCase().includes('hetal')) ||
            (d.donorId && d.donorId.email && d.donorId.email.toLowerCase().includes('hetal'))
        );

        if (searchRes.length > 0 && allMatch) {
            console.log("PASS: Search returned relevant results for 'hetal'");
        } else if (searchRes.length === 0) {
            console.log("SKIP: No results found for 'hetal'. Verify if data exists.");
        } else {
            console.log("FAIL: Search returned irrelevant results");
            console.log(JSON.stringify(searchRes, null, 2));
        }

        console.log("\nTesting Donation Search (query: 'REC')...");
        const recRes = await getRequest('/donations/read?search=REC');
        console.log(`Found ${recRes.length} results.`);
        if (recRes.length > 0) {
            console.log("PASS: Search returned results for 'REC'");
        } else {
            console.log("FAIL: Search returned no results for 'REC'");
        }

    } catch (e) {
        console.error("Test Failed", e);
    }
}
run();
