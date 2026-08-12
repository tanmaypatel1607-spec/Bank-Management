// async function testDuplicates() {
//     try {
//         const testDonor = {
//             name: "Duplicate Test Donor",
//             email: "duplicate@test.com",
//             phone: "1122334455",
//             pan: "TESTP1234D",
//             type: "General",
//             category: "Individual"
//         };

//         console.log('--- Phase 1: Creating initial donor ---');
//         const createRes = await fetch('http://localhost:4000/donors/create', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(testDonor)
//         });
//         const created = await createRes.json();
//         console.log('Create Result:', created);

//         if (!createRes.ok) {
//             console.error('Failed to create donor:', created.error);
//             return;
//         }

//         const donorId = created._id;

//         console.log('\n--- Phase 2: Testing duplicate PAN ---');
//         const dupPan = { ...testDonor, email: "other@test.com", phone: "1122334466" };
//         const panRes = await fetch('http://localhost:4000/donors/create', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(dupPan)
//         });
//         console.log('PAN Duplicate status:', panRes.status);
//         console.log('PAN Duplicate result:', await panRes.json());

//         console.log('\n--- Phase 3: Testing duplicate Phone ---');
//         const dupPhone = { ...testDonor, email: "other2@test.com", pan: "TESTP1234E" };
//         const phoneRes = await fetch('http://localhost:4000/donors/create', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(dupPhone)
//         });
//         console.log('Phone Duplicate status:', phoneRes.status);
//         console.log('Phone Duplicate result:', await phoneRes.json());

//         console.log('\n--- Phase 4: Testing duplicate Email ---');
//         const dupEmail = { ...testDonor, phone: "1122334477", pan: "TESTP1234F" };
//         const emailRes = await fetch('http://localhost:4000/donors/create', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(dupEmail)
//         });
//         console.log('Email Duplicate status:', emailRes.status);
//         console.log('Email Duplicate result:', await emailRes.json());

//         console.log('\n--- Phase 5: Cleaning up ---');
//         await fetch(`http://localhost:4000/donors/${donorId}`, { method: 'DELETE' });
//         console.log('Cleanup complete.');

//     } catch (error) {
//         console.error('Test failed:', error.message);
//     }
// }

// testDuplicates();
