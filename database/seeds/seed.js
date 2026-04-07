'use strict'

/*
|--------------------------------------------------------------------------
| Database Seeder
|--------------------------------------------------------------------------
| Seeds two admin users, each with their own devices and employees.
|
| Admin 1 — admin1@example.com : 5 devices, 8 employees
| Admin 2 — admin2@example.com : 3 devices, 6 employees
|
| Run: node backend/database/seeds/seed.js
|      (from the project root, with .env in backend/)
|
*/

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// Register models
require('../../bootstrap/cache/services');

const User     = mongoose.model('User');
const Device   = mongoose.model('Device');
const Employee = mongoose.model('Employee');

/*
|--------------------------------------------------------------------------
| DB Connection
|--------------------------------------------------------------------------
*/

const db = require('../../config/database').mongodb;
const uri = `mongodb://${db.username}:${encodeURIComponent(db.password)}@${db.host}:${db.port}/${db.database}?authSource=${db.authSource}`;

/*
|--------------------------------------------------------------------------
| Seed Data
|--------------------------------------------------------------------------
*/

const ADMINS = [
  {
    fullName: 'Admin One',
    email:    'admin1@example.com',
    password: 'Admin1234!',
    role:     'admin',
    devices: [
      { deviceName: 'MacBook Pro 14"',  serialNumber: 'SN-A1001', warranty: '2025-12-31', expiry: '2027-12-31', cost: '2499' },
      { deviceName: 'Dell XPS 15',      serialNumber: 'SN-A1002', warranty: '2025-06-30', expiry: '2026-06-30', cost: '1799' },
      { deviceName: 'iPhone 15 Pro',    serialNumber: 'SN-A1003', warranty: '2025-09-01', expiry: '2026-09-01', cost: '1199' },
      { deviceName: 'Logitech MX Keys', serialNumber: 'SN-A1004', warranty: '2024-11-30', expiry: '2025-11-30', cost: '119'  },
      { deviceName: 'Samsung 27" 4K',   serialNumber: 'SN-A1005', warranty: '2026-01-15', expiry: '2028-01-15', cost: '649'  },
    ],
    employees: [
      { fullName: 'Alice Johnson',  email: 'alice.johnson@corp.com',  phone: '555-0101' },
      { fullName: 'Bob Martinez',   email: 'bob.martinez@corp.com',   phone: '555-0102' },
      { fullName: 'Carol White',    email: 'carol.white@corp.com',    phone: '555-0103' },
      { fullName: 'David Lee',      email: 'david.lee@corp.com',      phone: '555-0104' },
      { fullName: 'Eva Green',      email: 'eva.green@corp.com',      phone: '555-0105' },
      { fullName: 'Frank Brown',    email: 'frank.brown@corp.com',    phone: '555-0106' },
      { fullName: 'Grace Kim',      email: 'grace.kim@corp.com',      phone: '555-0107' },
      { fullName: 'Henry Scott',    email: 'henry.scott@corp.com',    phone: '555-0108' },
    ],
  },
  {
    fullName: 'Admin Two',
    email:    'admin2@example.com',
    password: 'Admin1234!',
    role:     'admin',
    devices: [
      { deviceName: 'ThinkPad X1 Carbon', serialNumber: 'SN-B2001', warranty: '2025-08-20', expiry: '2027-08-20', cost: '1599' },
      { deviceName: 'iPad Pro 12.9"',     serialNumber: 'SN-B2002', warranty: '2025-03-15', expiry: '2026-03-15', cost: '1099' },
      { deviceName: 'Sony WH-1000XM5',   serialNumber: 'SN-B2003', warranty: '2025-05-10', expiry: '2026-05-10', cost: '349'  },
    ],
    employees: [
      { fullName: 'Isla Davis',    email: 'isla.davis@firm.com',    phone: '555-0201' },
      { fullName: 'Jack Wilson',   email: 'jack.wilson@firm.com',   phone: '555-0202' },
      { fullName: 'Karen Taylor',  email: 'karen.taylor@firm.com',  phone: '555-0203' },
      { fullName: 'Liam Anderson', email: 'liam.anderson@firm.com', phone: '555-0204' },
      { fullName: 'Mia Thomas',    email: 'mia.thomas@firm.com',    phone: '555-0205' },
      { fullName: 'Noah Jackson',  email: 'noah.jackson@firm.com',  phone: '555-0206' },
    ],
  },
];

/*
|--------------------------------------------------------------------------
| Seed Runner
|--------------------------------------------------------------------------
*/

async function seedAdmin(adminData) {
  const { devices: deviceList, employees: employeeList, ...userFields } = adminData;

  // Upsert admin user
  let admin = await User.findOne({ email: userFields.email });

  if (admin) {
    console.log(`  [skip] Admin already exists: ${userFields.email}`);
  } else {
    const password = bcrypt.hashSync(userFields.password, 10);
    admin = await User.create({ ...userFields, password });
    console.log(`  [ok] Created admin: ${userFields.email}`);
  }

  // Clear existing devices and employees owned by this admin to avoid duplicates
  await Device.deleteMany({ adminId: admin._id });
  await Employee.deleteMany({ adminId: admin._id });

  // Create employees
  const employees = await Employee.insertMany(
    employeeList.map((e) => ({ ...e, adminId: admin._id }))
  );
  console.log(`  [ok] Created ${employees.length} employees`);

  // Create devices
  const devices = await Device.insertMany(
    deviceList.map((d) => ({ ...d, adminId: admin._id, status: 'active' }))
  );
  console.log(`  [ok] Created ${devices.length} devices`);

  return { admin, devices, employees };
}

async function run() {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB\n');

  for (const adminData of ADMINS) {
    console.log(`Seeding: ${adminData.fullName}`);
    await seedAdmin(adminData);
    console.log('');
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
