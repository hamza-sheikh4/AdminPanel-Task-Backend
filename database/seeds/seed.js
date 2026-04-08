'use strict'

/*
|--------------------------------------------------------------------------
| Database Seeder
|--------------------------------------------------------------------------
| Seeds two admin users, each with their own devices and employees.
|
| Admin 1 — admin1@example.com : Admin1234!
| Admin 2 — admin2@example.com : Admin1234!
|
| Run: node database/seeds/seed.js  (from inside backend/)
|
*/

require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const bcrypt           = require('bcryptjs');

const prisma = new PrismaClient();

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
      { fullName: 'Alice Johnson', email: 'alice.johnson@corp.com', phone: '555-0101' },
      { fullName: 'Bob Martinez',  email: 'bob.martinez@corp.com',  phone: '555-0102' },
      { fullName: 'Carol White',   email: 'carol.white@corp.com',   phone: '555-0103' },
      { fullName: 'David Lee',     email: 'david.lee@corp.com',     phone: '555-0104' },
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
    ],
  },
];

/*
|--------------------------------------------------------------------------
| Seed Runner
|--------------------------------------------------------------------------
*/

async function seedAdmin(adminData) {
  const { devices: deviceList, employees: employeeList, password, ...userFields } = adminData;

  // Upsert admin user
  let admin = await prisma.user.findUnique({ where: { email: userFields.email } });

  if (admin) {
    console.log(`  [skip] Admin already exists: ${userFields.email}`);
  } else {
    admin = await prisma.user.create({
      data: { ...userFields, password: bcrypt.hashSync(password, 10) },
    });
    console.log(`  [ok] Created admin: ${userFields.email}`);
  }

  // Clear existing devices and employees owned by this admin to avoid duplicates
  await prisma.device.deleteMany({ where: { adminId: admin.id } });
  await prisma.employee.deleteMany({ where: { adminId: admin.id } });

  // Create employees
  await prisma.employee.createMany({
    data: employeeList.map((e) => ({ ...e, adminId: admin.id })),
  });
  console.log(`  [ok] Created ${employeeList.length} employees`);

  // Create devices
  await prisma.device.createMany({
    data: deviceList.map((d) => ({ ...d, adminId: admin.id, status: 'active' })),
  });
  console.log(`  [ok] Created ${deviceList.length} devices`);
}

async function run() {
  console.log('Connecting to database...\n');

  for (const adminData of ADMINS) {
    console.log(`Seeding: ${adminData.fullName}`);
    await seedAdmin(adminData);
    console.log('');
  }

  console.log('Seed complete.');
  await prisma.$disconnect();
}

run().catch((err) => {
  console.error(err);
  prisma.$disconnect();
  process.exit(1);
});
