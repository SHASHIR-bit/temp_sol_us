const mongoose = require('mongoose');
require('dotenv').config();
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create default admin
    const existingAdmin = await Admin.findOne({ email: 'dsaisrujan@outlook.com' });
    if (!existingAdmin) {
      await Admin.create({
        name: 'SRUJAN',
        email: 'dsaisrujan@outlook.com',
        password: 'Srujan_D'
      });
      console.log('Default admin created');
    } else {
      console.log('Admin already exists');
    }

    // Create default employee
    const existingEmp = await Employee.findOne({ email: 'dsaisrujan@gmail.com' });
    if (!existingEmp) {
      await Employee.create({
        employeeId: 'SOL202512',
        email: 'dsaisrujan@gmail.com',
        password: 'SOL202512',
        firstName: 'SAI SRUJAN',
        lastName: 'DANDYALA',
        phone: '5714544710',
        idNumber: 'T475632',
        designation: 'SAP PROGRAMMER',
        status: 'Active',
        profileUpdated: true
      });
      console.log('Default employee created');
    } else {
      console.log('Employee already exists');
    }

    console.log('Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
