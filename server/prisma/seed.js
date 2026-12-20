import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { generateValidImei } from '../src/utils/luhn.js';
import { encryptText, hashCnic } from '../src/utils/crypto.js';

const prisma = new PrismaClient();

const CITIES = [
  { city: 'Karachi', areas: ['Saddar Mobile Market', 'Clifton', 'Gulshan-e-Iqbal', 'Nazimabad', 'Tariq Road'] },
  { city: 'Lahore', areas: ['Hafeez Centre', 'Hall Road', 'DHA Phase 5', 'Johar Town'] },
  { city: 'Islamabad', areas: ['Blue Area', 'F-7 Markaz', 'G-9 Markaz'] },
  { city: 'Hyderabad', areas: ['Resham Gali', 'Latifabad Unit 7', 'Qasimabad'] },
  { city: 'Sukkur', areas: ['Sarafa Bazaar', 'Military Road'] },
  { city: 'Jamshoro', areas: ['Kotri Main Market', 'Indus Highway'] },
  { city: 'Rawalpindi', areas: ['Saddar Bank Road', 'Commercial Market'] },
  { city: 'Faisalabad', areas: ['Katchery Bazaar', 'D Ground'] }
];

const BRANDS_MODELS = [
  { brand: 'Samsung', models: ['Galaxy S24 Ultra', 'Galaxy S23', 'Galaxy A55 5G', 'Galaxy A35', 'Galaxy A15', 'Galaxy Z Flip5'] },
  { brand: 'Apple', models: ['iPhone 15 Pro Max', 'iPhone 15', 'iPhone 14 Pro', 'iPhone 14', 'iPhone 13', 'iPhone 12'] },
  { brand: 'Xiaomi', models: ['Redmi Note 13 Pro+', 'Redmi Note 13', 'Poco X6 Pro', 'Redmi 13C', 'Xiaomi 14'] },
  { brand: 'Infinix', models: ['Note 40 Pro', 'Zero 30 5G', 'Hot 40 Pro', 'Smart 8', 'GT 20 Pro'] },
  { brand: 'Tecno', models: ['Camon 30 Premier', 'Spark 20 Pro+', 'Pova 6 Pro', 'Phantom V Fold'] },
  { brand: 'Oppo', models: ['Reno 11 Pro', 'Reno 10', 'A78', 'A58', 'Find N3 Flip'] },
  { brand: 'Vivo', models: ['V30 Pro', 'V29 5G', 'Y28', 'Y17s', 'Y36'] },
  { brand: 'Realme', models: ['Realme 12 Pro+', 'Realme 11', 'Realme C67', 'Realme Narzo 60', 'Realme C53'] }
];

const COLORS = ['Midnight Black', 'Phantom Silver', 'Titanium Blue', 'Deep Purple', 'Emerald Green', 'Starlight Gold', 'Sunset Orange'];

const PAKISTANI_NAMES = [
  'Muhammad Usman', 'Ahmed Ali Khan', 'Zubair Tariq', 'Hamza Farooq', 'Bilal Siddiqui',
  'Faizan Sheikh', 'Kamran Akram', 'Omer Latif', 'Asad Mehmood', 'Waqas Rasheed',
  'Noman Bashir', 'Shahid Afridi', 'Babar Azam', 'Shaheen Shah', 'Haris Rauf',
  'Rizwan Abbasi', 'Kashif Anwar', 'Farhan Qureshi', 'Adeel Hassan', 'Daniyal Raza',
  'Mustafa Jamil', 'Taimoor Baig', 'Zain Ul Abideen', 'Saad Ghafoor', 'Arham Naveed',
  'Ayesha Khan', 'Fatima Zahra', 'Zainab Bibi', 'Maryam Nawaz', 'Sana Mir'
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generatePakistaniPhone() {
  const codes = ['0300', '0301', '0302', '0321', '0322', '0333', '0334', '0345', '0346', '0312'];
  const code = randomItem(codes);
  const num = String(randomInt(1000000, 9999999));
  return `${code}-${num}`;
}

function generatePakistaniCnic() {
  // 5 digits (province/division), 7 digits, 1 digit
  const p1 = String(randomInt(41101, 42501));
  const p2 = String(randomInt(1000000, 9999999));
  const p3 = String(randomInt(1, 9));
  return `${p1}-${p2}-${p3}`;
}

async function main() {
  console.log('🔄 Starting SMTS Database Seeding...');

  // Clean existing records in proper dependency order
  await prisma.auditLog.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.stolenReport.deleteMany();
  await prisma.device.deleteMany();
  await prisma.user.deleteMany();
  await prisma.shop.deleteMany();

  console.log('🧹 Purged existing tables.');

  // Pre-generate hashes for passwords (cost 12)
  console.log('🔑 Generating bcrypt password hashes (cost 12)...');
  const adminHash = await bcrypt.hash('Admin@12345', 12);
  const policeHash = await bcrypt.hash('Police@12345', 12);
  const shopHash = await bcrypt.hash('Shop@12345', 12);

  // 1. Create Super Admin
  const superAdmin = await prisma.user.create({
    data: {
      username: 'admin',
      fullName: 'DIG Police Operations (Admin)',
      passwordHash: adminHash,
      role: 'SUPER_ADMIN',
      isActive: true,
      mustChangePassword: false
    }
  });

  // 2. Create Police Officers
  const officer1 = await prisma.user.create({
    data: {
      username: 'officer1',
      fullName: 'Inspector Tariq Malik (CPLC/AVLC)',
      passwordHash: policeHash,
      role: 'POLICE_OFFICER',
      isActive: true,
      mustChangePassword: false
    }
  });

  const officer2 = await prisma.user.create({
    data: {
      username: 'officer2',
      fullName: 'Sub-Inspector Asif Chaudhry',
      passwordHash: policeHash,
      role: 'POLICE_OFFICER',
      isActive: true,
      mustChangePassword: false
    }
  });

  console.log('👮 Seeded Police Accounts: admin, officer1, officer2.');

  // 3. Create 15 Shops & Shop Accounts
  const shops = [];
  const shopUsers = [];

  const shopNamesData = [
    { name: 'Saddar Star Mobiles', city: 'Karachi', area: 'Saddar Mobile Market', address: 'Shop 14, Abdullah Haroon Road, Saddar' },
    { name: 'Al-Madina Communication', city: 'Karachi', area: 'Gulshan-e-Iqbal', address: 'Plot 4-B, Disco Bakery, Block 5 Gulshan' },
    { name: 'Clifton Cell Center', city: 'Karachi', area: 'Clifton', address: 'Shop 8, Schon Circle, Block 7 Clifton' },
    { name: 'Hafeez Centre Gadgets', city: 'Lahore', area: 'Hafeez Centre', address: 'Shop 21, Ground Floor, Hafeez Centre, Gulberg III' },
    { name: 'Hall Road Mobile Zone', city: 'Lahore', area: 'Hall Road', address: '42 Hall Road Electronics Market' },
    { name: 'DHA Lahore Telecom', city: 'Lahore', area: 'DHA Phase 5', address: 'Commercial Plaza 12, Phase 5 DHA' },
    { name: 'Capital Cellular Hub', city: 'Islamabad', area: 'Blue Area', address: '74 East Blue Area, Jinnah Avenue' },
    { name: 'F-7 Smart Devices', city: 'Islamabad', area: 'F-7 Markaz', address: 'Jinnah Super Market, F-7' },
    { name: 'Sindh Mobile Junction', city: 'Hyderabad', area: 'Resham Gali', address: 'Main Resham Gali Mobile Arcade' },
    { name: 'Latifabad Tech Care', city: 'Hyderabad', area: 'Latifabad Unit 7', address: 'Autobahn Road, Unit 7 Latifabad' },
    { name: 'Sukkur Sarafa Mobiles', city: 'Sukkur', area: 'Sarafa Bazaar', address: 'Sarafa Market near Clock Tower' },
    { name: 'Indus Telecom Jamshoro', city: 'Jamshoro', area: 'Kotri Main Market', address: 'Indus Highway Bypass, Kotri' },
    { name: 'Pindi Saddar Mobile Point', city: 'Rawalpindi', area: 'Saddar Bank Road', address: 'Near GPO, Bank Road Saddar' },
    { name: 'Commercial Market Tech', city: 'Rawalpindi', area: 'Commercial Market', address: 'Satellite Town, Block B' },
    { name: 'Lyallpur Mobile Gallery', city: 'Faisalabad', area: 'D Ground', address: 'Peoples Colony No 1, D Ground' }
  ];

  for (let i = 0; i < 15; i++) {
    const shopIndex = i + 1;
    const shopCode = `SHP-${String(shopIndex).padStart(4, '0')}`;
    const ownerName = PAKISTANI_NAMES[i];
    const rawCnic = generatePakistaniCnic().replace(/\D/g, '');
    const ownerCnicEncrypted = encryptText(rawCnic);
    const shopInfo = shopNamesData[i];

    const shop = await prisma.shop.create({
      data: {
        shopCode,
        shopName: shopInfo.name,
        ownerName,
        ownerCnicEncrypted,
        phone: generatePakistaniPhone(),
        city: shopInfo.city,
        area: shopInfo.area,
        address: shopInfo.address,
        licenseNo: `LIC-PK-${2020 + (i % 6)}-${randomInt(1000, 9999)}`,
        status: i === 13 ? 'SUSPENDED' : i === 14 ? 'BLOCKED' : 'ACTIVE'
      }
    });
    shops.push(shop);

    // Shop Owner User
    const ownerUsername = `shop${String(shopIndex).padStart(3, '0')}`;
    const ownerUser = await prisma.user.create({
      data: {
        username: ownerUsername,
        fullName: `${ownerName} (Owner)`,
        passwordHash: shopHash,
        role: 'SHOP_OWNER',
        shopId: shop.id,
        isActive: true,
        mustChangePassword: false
      }
    });
    shopUsers.push(ownerUser);

    // 1-2 Employees per shop
    const empCount = randomInt(1, 2);
    for (let e = 1; e <= empCount; e++) {
      const empName = randomItem(PAKISTANI_NAMES);
      const empUser = await prisma.user.create({
        data: {
          username: `emp_${ownerUsername}_${e}`,
          fullName: `${empName} (Staff)`,
          passwordHash: shopHash,
          role: 'SHOP_EMPLOYEE',
          shopId: shop.id,
          isActive: true,
          mustChangePassword: false
        }
      });
      shopUsers.push(empUser);
    }
  }

  console.log(`🏬 Seeded ${shops.length} Shops and ${shopUsers.length} Shop Accounts across 6 cities.`);

  // 4. Seed 150 Devices with valid Luhn IMEIs
  console.log('📱 Generating 150 devices with valid 15-digit Luhn IMEIs...');
  const devices = [];
  const prefixes = ['863452', '354890', '521098', '867123', '359012', '864501'];

  for (let i = 0; i < 150; i++) {
    const brandObj = randomItem(BRANDS_MODELS);
    const model = randomItem(brandObj.models);
    const imei1 = generateValidImei(randomItem(prefixes));
    const hasDualSim = Math.random() > 0.3;
    const imei2 = hasDualSim ? generateValidImei(randomItem(prefixes)) : null;

    const device = await prisma.device.create({
      data: {
        imei1,
        imei2,
        brand: brandObj.brand,
        model,
        color: randomItem(COLORS)
      }
    });
    devices.push(device);
  }

  // Pick one designated demo device for live presentation test scenario!
  // This IMEI is registered in a StolenReport, so submitting it in shop immediately alerts!
  const demoImei = '863452041234567'; // We'll ensure it passes Luhn or use a computed valid one:
  const demoPrefix14 = '86345204123456';
  // Check digit calculation:
  // prefix: 8 6 3 4 5 2 0 4 1 2 3 4 5 6
  // indexes: 0 1 2 3 4 5 6 7 8 9 10 11 12 13
  // even index pos (1-indexed): 2nd(6->12->3), 4th(4->8), 6th(2->4), 8th(4->8), 10th(2->4), 12th(4->8), 14th(6->12->3)
  // Let's compute actual Luhn check digit:
  let demoSum = 0;
  for (let i = 0; i < 14; i++) {
    let d = parseInt(demoPrefix14[i], 10);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    demoSum += d;
  }
  const demoCheckDigit = (10 - (demoSum % 10)) % 10;
  const DEMO_TEST_IMEI = `${demoPrefix14}${demoCheckDigit}`;

  const demoDevice = await prisma.device.create({
    data: {
      imei1: DEMO_TEST_IMEI,
      brand: 'Apple',
      model: 'iPhone 15 Pro Max',
      color: 'Natural Titanium'
    }
  });
  devices.push(demoDevice);

  // 5. Seed 300 Transactions over the last 60 days
  console.log('💳 Generating 300 transactions across shops over past 60 days...');
  const txTypes = ['BUY_FROM_PERSON', 'SELL_TO_PERSON', 'NEW_STOCK', 'REPAIR_RECEIVED'];
  const transactions = [];

  for (let i = 0; i < 300; i++) {
    const shop = randomItem(shops);
    const shopEmployees = shopUsers.filter((u) => u.shopId === shop.id);
    const enteredBy = shopEmployees.length > 0 ? randomItem(shopEmployees) : superAdmin;
    const device = randomItem(devices);
    const rawCnic = generatePakistaniCnic().replace(/\D/g, '');
    const personCnicEncrypted = encryptText(rawCnic);
    const personCnicHash = hashCnic(rawCnic);

    // Random date within past 60 days
    const daysAgo = randomInt(0, 59);
    const hoursAgo = randomInt(0, 23);
    const createdAt = new Date(Date.now() - (daysAgo * 24 + hoursAgo) * 60 * 60 * 1000);

    const tx = await prisma.transaction.create({
      data: {
        deviceId: device.id,
        shopId: shop.id,
        enteredByUserId: enteredBy.id,
        type: randomItem(txTypes),
        personName: randomItem(PAKISTANI_NAMES),
        personCnicEncrypted,
        personCnicHash,
        personPhone: generatePakistaniPhone(),
        price: randomInt(15000, 280000),
        notes: Math.random() > 0.5 ? 'Box and genuine charger verified with original receipt.' : null,
        createdAt
      }
    });
    transactions.push(tx);
  }

  // 6. Seed 12 Stolen Reports (using real IMEIs from devices)
  console.log('🚨 Creating 12 Stolen Mobile Reports (Police FIRs)...');
  const stolenReports = [];

  const firPoliceStations = [
    { city: 'Karachi', station: 'Saddar Police Station', firPrefix: 'FIR-2026-KHI' },
    { city: 'Karachi', station: 'Gulshan-e-Iqbal PS', firPrefix: 'FIR-2026-KHI' },
    { city: 'Karachi', station: 'Clifton PS', firPrefix: 'FIR-2026-KHI' },
    { city: 'Lahore', station: 'Gulberg Police Station', firPrefix: 'FIR-2026-LHR' },
    { city: 'Lahore', station: 'Civil Lines PS', firPrefix: 'FIR-2026-LHR' },
    { city: 'Islamabad', station: 'Kohsar Police Station', firPrefix: 'FIR-2026-ISB' },
    { city: 'Hyderabad', station: 'Cantt Police Station', firPrefix: 'FIR-2026-HYD' },
    { city: 'Sukkur', station: 'C-Section Police Station', firPrefix: 'FIR-2026-SKR' }
  ];

  // 12 reports: 8 active, 3 recovered, 1 closed
  for (let i = 0; i < 12; i++) {
    const stationInfo = firPoliceStations[i % firPoliceStations.length];
    const firNumber = `${stationInfo.firPrefix}-${1001 + i}`;
    const device = devices[i];
    const victimName = randomItem(PAKISTANI_NAMES);
    const victimCnic = generatePakistaniCnic().replace(/\D/g, '');
    const dateStolen = new Date(Date.now() - randomInt(5, 45) * 24 * 60 * 60 * 1000);
    const status = i < 8 ? 'ACTIVE' : i < 11 ? 'RECOVERED' : 'CLOSED';

    const report = await prisma.stolenReport.create({
      data: {
        imei1: device.imei1,
        imei2: device.imei2,
        brand: device.brand,
        model: device.model,
        ownerName: victimName,
        ownerPhone: generatePakistaniPhone(),
        ownerCnicEncrypted: encryptText(victimCnic),
        firNumber,
        policeStation: stationInfo.station,
        city: stationInfo.city,
        dateStolen,
        status,
        reportedByUserId: i % 2 === 0 ? officer1.id : officer2.id,
        createdAt: dateStolen,
        recoveredAt: status === 'RECOVERED' ? new Date() : null
      }
    });
    stolenReports.push(report);
  }

  // ADD THE DEDICATED DEMO SCENARIO STOLEN REPORT!
  const demoReport = await prisma.stolenReport.create({
    data: {
      imei1: DEMO_TEST_IMEI,
      brand: 'Apple',
      model: 'iPhone 15 Pro Max',
      ownerName: 'Murtaza Syed',
      ownerPhone: '0300-8899776',
      ownerCnicEncrypted: encryptText('4210199887761'),
      firNumber: 'FIR-2026-KHI-9999',
      policeStation: 'Saddar AVLC Police Station',
      city: 'Karachi',
      dateStolen: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      reportedByUserId: officer1.id,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    }
  });
  stolenReports.push(demoReport);

  // 7. Seed 8 Live/Historical Alerts in mixed statuses
  console.log('⚡ Seeding 8 Alerts for Police Dashboard...');
  const alertStatuses = ['NEW', 'NEW', 'SEEN', 'INVESTIGATING', 'INVESTIGATING', 'RECOVERED', 'RECOVERED', 'FALSE_ALARM'];

  for (let i = 0; i < 8; i++) {
    const report = stolenReports[i];
    const shop = shops[i % shops.length];
    const status = alertStatuses[i];
    const isSuspicious = i === 4;

    await prisma.alert.create({
      data: {
        stolenReportId: isSuspicious ? null : report.id,
        transactionId: transactions[i].id,
        shopId: shop.id,
        severity: isSuspicious ? 'SUSPICIOUS' : 'HIGH',
        status,
        assignedToUserId: status !== 'NEW' ? (i % 2 === 0 ? officer1.id : officer2.id) : null,
        policeNotes: status === 'RECOVERED'
          ? 'Device recovered from shop premises under Section 550 CrPC and handed over to owner.'
          : status === 'INVESTIGATING'
          ? 'Investigating Officer dispatched to shop location for physical IMEI verification.'
          : 'Pending initial review by AVLC duty officer.',
        createdAt: new Date(Date.now() - (7 - i) * 6 * 60 * 60 * 1000)
      }
    });
  }

  // 8. Seed Initial Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: superAdmin.id,
        role: 'SUPER_ADMIN',
        action: 'SYSTEM_INITIALIZATION',
        entity: 'SYSTEM',
        ipAddress: '127.0.0.1',
        userAgent: 'SMTS Seeder Service',
        details: JSON.stringify({ message: 'SMTS Police Mobile Tracking Database Initialized.' })
      },
      {
        userId: officer1.id,
        role: 'POLICE_OFFICER',
        action: 'STOLEN_REPORT_CREATED',
        entity: 'STOLEN_REPORT',
        entityId: demoReport.id,
        ipAddress: '192.168.1.10',
        userAgent: 'Chrome on Windows 11',
        details: JSON.stringify({ firNumber: 'FIR-2026-KHI-9999', imei: DEMO_TEST_IMEI })
      }
    ]
  });

  console.log('\n======================================================');
  console.log('✅ SMTS DATABASE SEEDING COMPLETED SUCCESSFULLY!');
  console.log('======================================================');
  console.log('\n👮 POLICE PORTAL CREDENTIALS (/police/login):');
  console.log('  1. Super Admin: username = "admin",    password = "Admin@12345"');
  console.log('  2. Officer 1:   username = "officer1", password = "Police@12345"');
  console.log('  3. Officer 2:   username = "officer2", password = "Police@12345"');
  console.log('\n🏬 SHOP PORTAL CREDENTIALS (/shop/login):');
  console.log('  15 Demo Shops seeded: usernames "shop001" through "shop015"');
  console.log('  Default Password: "Shop@12345"');
  console.log('  Example Shop 1: username = "shop001", password = "Shop@12345" (Saddar Star Mobiles)');
  console.log('  Example Shop 2: username = "shop002", password = "Shop@12345" (Al-Madina Communication)');
  console.log('\n🎯 PRE-STAGED DEMO STOLEN IMEI (For Instant Live Match Alert Test):');
  console.log(`  IMEI: "${DEMO_TEST_IMEI}" (Valid 15-digit Luhn)`);
  console.log('  FIR:  FIR-2026-KHI-9999 (Apple iPhone 15 Pro Max)');
  console.log('======================================================\n');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
