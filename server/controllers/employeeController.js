const Employee = require('../models/Employee');
const TimesheetEntry = require('../models/TimesheetEntry');
const { deleteFromStorage } = require('../config/supabaseStorage');

// Get all employees
exports.getAllEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { employeeId: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const employees = await Employee.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single employee
exports.getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .select('-password -resetPasswordToken -resetPasswordExpire');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add employee (Admin)
exports.addEmployee = async (req, res) => {
  try {
    const { employeeId, email } = req.body;

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({
      $or: [{ employeeId }, { email: email.toLowerCase() }]
    });

    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee with this ID or email already exists' });
    }

    // Create employee with default password (employeeId)
    const employee = await Employee.create({
      employeeId,
      email: email.toLowerCase(),
      password: employeeId // Default password is the employee ID
    });

    const employeeData = employee.toObject();
    delete employeeData.password;

    res.status(201).json(employeeData);
  } catch (error) {
    console.error('Add employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update employee (Admin - ID and Email only)
exports.updateEmployee = async (req, res) => {
  try {
    const { employeeId, email } = req.body;

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check for duplicate email/ID (excluding current employee)
    if (email && email !== employee.email) {
      const emailExists = await Employee.findOne({ email: email.toLowerCase(), _id: { $ne: req.params.id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    if (employeeId && employeeId !== employee.employeeId) {
      const idExists = await Employee.findOne({ employeeId, _id: { $ne: req.params.id } });
      if (idExists) {
        return res.status(400).json({ message: 'Employee ID already in use' });
      }
    }

    if (employeeId) employee.employeeId = employeeId;
    if (email) employee.email = email.toLowerCase();

    await employee.save();

    const employeeData = employee.toObject();
    delete employeeData.password;

    res.json(employeeData);
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete employee (Admin)
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Also delete stored files & timesheet entries for this employee
    const empEntries = await TimesheetEntry.find({ employeeId: employee.employeeId });
    await Promise.all(
      empEntries
        .filter((e) => e.fileUrl)
        .map((e) => deleteFromStorage(e.fileUrl))
    );
    await TimesheetEntry.deleteMany({ employeeId: employee.employeeId });

    await Employee.findByIdAndDelete(req.params.id);

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update own profile (Employee)
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, dateOfBirth, idNumber, designation, currentAddress } = req.body;

    const employee = await Employee.findById(req.user.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (firstName !== undefined) employee.firstName = firstName;
    if (lastName !== undefined) employee.lastName = lastName;
    if (phone !== undefined) employee.phone = phone;
    if (dateOfBirth !== undefined) employee.dateOfBirth = dateOfBirth;
    if (idNumber !== undefined) employee.idNumber = idNumber;
    if (designation !== undefined) employee.designation = designation;
    if (currentAddress !== undefined) employee.currentAddress = currentAddress;
    employee.profileUpdated = true;

    await employee.save();

    const employeeData = employee.toObject();
    delete employeeData.password;

    res.json(employeeData);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
