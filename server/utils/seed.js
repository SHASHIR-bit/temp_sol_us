require('dotenv').config();
const supabaseDb = require('../config/supabaseDb');
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');

const seedDB = async () => {
  try {
    supabaseDb.init();

    const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
    const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'System Admin';

    if (adminEmail && adminPassword) {
      const existingAdmin = await Admin.findOne({ email: adminEmail });
      if (!existingAdmin) {
        await Admin.create({
          name: adminName,
          firstName: process.env.SEED_ADMIN_FIRST_NAME || adminName,
          lastName: process.env.SEED_ADMIN_LAST_NAME || '',
          email: adminEmail,
          designation: process.env.SEED_ADMIN_DESIGNATION || 'Administrator',
          password: adminPassword
        });
        console.log(`Seeded admin account: ${adminEmail}`);
      } else {
        console.log(`Admin already exists: ${adminEmail}`);
      }
    } else {
      console.log('Skipping admin seed (set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env to seed an admin).');
    }

    const empId = process.env.SEED_EMPLOYEE_ID?.trim().toUpperCase();
    const empEmail = process.env.SEED_EMPLOYEE_EMAIL?.trim().toLowerCase();
    const empPassword = process.env.SEED_EMPLOYEE_PASSWORD?.trim();

    if (empId && empEmail && empPassword) {
      const existingEmp = await Employee.findOne({
        $or: [{ email: empEmail }, { employeeId: empId }]
      });
      if (!existingEmp) {
        await Employee.create({
          employeeId: empId,
          email: empEmail,
          password: empPassword,
          firstName: process.env.SEED_EMPLOYEE_FIRST_NAME || '',
          lastName: process.env.SEED_EMPLOYEE_LAST_NAME || '',
          designation: process.env.SEED_EMPLOYEE_DESIGNATION || '',
          status: 'Active',
          profileUpdated: false
        });
        console.log(`Seeded employee account: ${empId}`);
      } else {
        console.log(`Employee already exists: ${empId}`);
      }
    } else {
      console.log('Skipping employee seed (set SEED_EMPLOYEE_ID, SEED_EMPLOYEE_EMAIL, and SEED_EMPLOYEE_PASSWORD in .env to seed an employee).');
    }

    console.log('Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
