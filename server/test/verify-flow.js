process.env.NODE_ENV = 'test';
import { prisma } from '../src/lib/prisma.js';
import { generateValidImei } from '../src/utils/luhn.js';
import { httpServer } from '../src/server.js';

async function runTests() {
  console.log('🧪 Starting End-to-End Automated Verification of SMTS System...');

  // Start test server on 5099
  await new Promise((resolve) => httpServer.listen(5099, '127.0.0.1', resolve));
  const baseUrl = 'http://127.0.0.1:5099';
  console.log(`📡 Test server running at ${baseUrl}`);

  let policeToken = null;
  let shopToken = null;

  try {
    // Test 1: Health check
    console.log('\n--- Test 1: Health Check ---');
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const healthData = await healthRes.json();
    console.log('Health check status:', healthData.status);
    if (healthData.status !== 'ONLINE') throw new Error('Health check failed');
    console.log('✅ Test 1 Passed');

    // Test 2: Role separation - Shop user cannot login to Police portal
    console.log('\n--- Test 2: Portal Separation Security ---');
    const crossLoginRes = await fetch(`${baseUrl}/api/auth/police/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'shop001', password: 'Shop@12345' })
    });
    console.log('Shop user login at Police Portal status:', crossLoginRes.status);
    if (crossLoginRes.status !== 401) throw new Error('Security breach: Shop user logged in via Police Portal!');
    console.log('✅ Test 2 Passed: Shop user properly rejected at Police portal');

    // Test 3: Police Login
    console.log('\n--- Test 3: Police Authentication ---');
    const policeLoginRes = await fetch(`${baseUrl}/api/auth/police/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'officer1', password: 'Police@12345' })
    });
    const policeLoginData = await policeLoginRes.json();
    if (!policeLoginData.success) throw new Error('Police login failed: ' + policeLoginData.message);
    policeToken = policeLoginData.token;
    console.log(`✅ Test 3 Passed: Authenticated as ${policeLoginData.user.fullName} (${policeLoginData.user.role})`);

    // Test 4: Shop Login
    console.log('\n--- Test 4: Shop Authentication ---');
    const shopLoginRes = await fetch(`${baseUrl}/api/auth/shop/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'shop001', password: 'Shop@12345' })
    });
    const shopLoginData = await shopLoginRes.json();
    if (!shopLoginData.success) throw new Error('Shop login failed: ' + shopLoginData.message);
    shopToken = shopLoginData.token;
    console.log(`✅ Test 4 Passed: Authenticated as ${shopLoginData.user.fullName} (Shop: ${shopLoginData.user.shopId})`);

    // Test 5: Police adds a new Stolen Report
    console.log('\n--- Test 5: Police files new Stolen Report ---');
    const testImei = generateValidImei('863452');
    const testFir = `FIR-TEST-${Date.now().toString().slice(-6)}`;
    console.log(`Generated Valid Test IMEI: ${testImei}, FIR: ${testFir}`);

    const stolenReportRes = await fetch(`${baseUrl}/api/police/stolen-reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${policeToken}`
      },
      body: JSON.stringify({
        imei1: testImei,
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        ownerName: 'Ali Raza Demo',
        ownerPhone: '0301-9988776',
        ownerCnic: '42101-9876543-1',
        firNumber: testFir,
        policeStation: 'Clifton PS',
        city: 'Karachi',
        dateStolen: '2026-10-25'
      })
    });
    const stolenReportData = await stolenReportRes.json();
    if (!stolenReportData.success) throw new Error('Failed to create stolen report: ' + stolenReportData.message);
    console.log(`✅ Test 5 Passed: Stolen report filed (ID: ${stolenReportData.report.id})`);

    // Test 6: Shop submits an invalid IMEI (Luhn check failure)
    console.log('\n--- Test 6: Shop submits Invalid IMEI Check ---');
    const invalidImeiRes = await fetch(`${baseUrl}/api/shop/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${shopToken}`
      },
      body: JSON.stringify({
        imei1: '123456789012345', // fails Luhn
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        type: 'BUY_FROM_PERSON',
        personName: 'Zubair Bad',
        personCnic: '42101-1122334-1',
        personPhone: '0300-1122334'
      })
    });
    const invalidImeiData = await invalidImeiRes.json();
    console.log('Invalid IMEI response:', invalidImeiData);
    if (invalidImeiRes.status !== 400 || !invalidImeiData.message.includes('Invalid IMEI')) {
      throw new Error('Server accepted invalid IMEI!');
    }
    console.log('✅ Test 6 Passed: Invalid IMEI properly rejected with 400 Bad Request');

    // Test 7: Shop enters the STOLEN IMEI (Silent Police Alerting)
    console.log('\n--- Test 7: Silent Stolen Match Entry Flow ---');
    const entryRes = await fetch(`${baseUrl}/api/shop/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${shopToken}`
      },
      body: JSON.stringify({
        imei1: testImei,
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        color: 'Titanium Black',
        type: 'BUY_FROM_PERSON',
        personName: 'Suspect Citizen Demo',
        personCnic: '42101-7788990-1',
        personPhone: '0333-7788990',
        price: 180000,
        notes: 'Citizen selling phone without original box.'
      })
    });
    const entryData = await entryRes.json();
    console.log('Shopkeeper response payload:', entryData);
    if (!entryData.success || entryData.message !== 'Entry saved successfully.') {
      throw new Error('Shop did not get neutral success message! Alert leaked!');
    }
    console.log('✅ Test 7 Passed: Shopkeeper received neutral success message ("Entry saved successfully.")');

    // Test 8: Verify Police Alert was created in database
    console.log('\n--- Test 8: Verify Police Alert Generated ---');
    const alertsRes = await fetch(`${baseUrl}/api/police/alerts?search=${testFir}`, {
      headers: { Authorization: `Bearer ${policeToken}` }
    });
    const alertsData = await alertsRes.json();
    if (!alertsData.success || alertsData.alerts.length === 0) {
      throw new Error('Police did not receive high-severity alert for stolen match!');
    }
    const triggeredAlert = alertsData.alerts[0];
    console.log(`Alert found: ID ${triggeredAlert.id}, Severity: ${triggeredAlert.severity}, Status: ${triggeredAlert.status}`);
    console.log(`Shop: ${triggeredAlert.shop.shopName}, Citizen: ${triggeredAlert.person.name}`);
    if (triggeredAlert.severity !== 'HIGH' || triggeredAlert.status !== 'NEW') {
      throw new Error('Alert severity or status incorrect!');
    }
    console.log('✅ Test 8 Passed: High-severity police alert successfully created');

    // Test 9: Decrypt Citizen CNIC (Mandatory Audit Logging)
    console.log('\n--- Test 9: Decrypt Citizen CNIC with Audit Logging ---');
    const decryptRes = await fetch(`${baseUrl}/api/police/decrypt-cnic`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${policeToken}`
      },
      body: JSON.stringify({
        entity: 'TRANSACTION',
        entityId: triggeredAlert.person.transactionId
      })
    });
    const decryptData = await decryptRes.json();
    console.log('Decrypted CNIC:', decryptData.cnic);
    if (!decryptData.success || decryptData.cnic !== '42101-7788990-1') {
      throw new Error('CNIC Decryption failed or incorrect value!');
    }

    // Verify audit log exists
    const auditLogs = await prisma.auditLog.findMany({
      where: { action: 'VIEW_DECRYPTED_CNIC' },
      orderBy: { createdAt: 'desc' },
      take: 1
    });
    if (auditLogs.length === 0) throw new Error('Missing audit log for CNIC decryption!');
    console.log('Audit log verified:', auditLogs[0].action, 'by user:', auditLogs[0].userId);
    console.log('✅ Test 9 Passed: AES-256-GCM Decryption and Audit Log verified');

    // Test 10: Update Alert to INVESTIGATING and then RECOVERED
    console.log('\n--- Test 10: Alert Status Update & Phone Recovery ---');
    const updateRes = await fetch(`${baseUrl}/api/police/alerts/${triggeredAlert.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${policeToken}`
      },
      body: JSON.stringify({
        status: 'RECOVERED',
        policeNotes: 'Device recovered under Section 550 CrPC by AVLC team.'
      })
    });
    const updateData = await updateRes.json();
    if (!updateData.success || updateData.alert.status !== 'RECOVERED') {
      throw new Error('Failed to update alert to RECOVERED');
    }

    // Check if StolenReport status was also synchronized to RECOVERED
    const updatedReport = await prisma.stolenReport.findUnique({
      where: { id: stolenReportData.report.id }
    });
    console.log('Synchronized Stolen Report status:', updatedReport.status, 'RecoveredAt:', updatedReport.recoveredAt);
    if (updatedReport.status !== 'RECOVERED' || !updatedReport.recoveredAt) {
      throw new Error('Stolen report was not updated to RECOVERED!');
    }
    console.log('✅ Test 10 Passed: Alert and Stolen Report synchronized to RECOVERED');

    console.log('\n🎉 ALL 10 TESTS PASSED END-TO-END WITH 100% SUCCESS!');
  } finally {
    httpServer.close();
    await prisma.$disconnect();
  }
}

runTests().catch((e) => {
  console.error('❌ Test failed:', e);
  process.exit(1);
});
