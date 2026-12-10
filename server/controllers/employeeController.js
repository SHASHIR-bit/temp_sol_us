const Employee = require('../models/Employee');
const TimesheetEntry = require('../models/TimesheetEntry');
const { deleteFromStorage } = require('../config/supabaseStorage');
const { sendEmployeeCredentialsEmail, resolvePortalBaseUrl } = require('../utils/emailService');
const { getPlatformSettings } = require('../utils/platformSettingsHelper');

async function notifyEmployeeCredentials({ req, employee, temporaryPassword, isPasswordReset = false }) {
  let fromEmail;
  try {
    const settings = await getPlatformSettings();
    fromEmail = settings?.timesheetEmailFrom;
  } catch (err) {
    console.error('Load platform settings for employee email failed:', err.message);
  }

  return sendEmployeeCredentialsEmail({
    employeeId: employee.employeeId,
    email: employee.email,
    temporaryPassword,
    portalBaseUrl: resolvePortalBaseUrl(req),
    fromEmail,
    isPasswordReset
  });
}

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
    const cleanEmpId = String(req.body.employeeId || '').trim().toUpperCase();
    const cleanEmail = String(req.body.email || '').trim().toLowerCase();
    const rawPassword = String(req.body.password || '').trim();

    if (!cleanEmpId || !cleanEmail) {
      return res.status(400).json({ message: 'Employee ID and email are required' });
    }

    const tempPassword = rawPassword || cleanEmpId;
    if (tempPassword.length < 6) {
      return res.status(400).json({ message: 'Temporary password must be at least 6 characters' });
    }

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({
      $or: [{ employeeId: cleanEmpId }, { email: cleanEmail }]
    });

    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee with this ID or email already exists' });
    }

    // Create employee with admin-provided temporary password (or employeeId fallback)
    const employee = await Employee.create({
      employeeId: cleanEmpId,
      email: cleanEmail,
      password: tempPassword
    });

    const employeeData = employee.toObject();
    delete employeeData.password;

    const emailResult = await notifyEmployeeCredentials({
      req,
      employee,
      temporaryPassword: tempPassword,
      isPasswordReset: false
    });

    res.status(201).json({
      ...employeeData,
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null
    });
  } catch (error) {
    console.error('Add employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update employee (Admin - ID, Email, and optional Temporary Password reset)
exports.updateEmployee = async (req, res) => {
  try {
    const cleanEmpId = req.body.employeeId ? String(req.body.employeeId).trim().toUpperCase() : '';
    const cleanEmail = req.body.email ? String(req.body.email).trim().toLowerCase() : '';
    const newTempPassword = req.body.password ? String(req.body.password).trim() : '';

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (newTempPassword && newTempPassword.length < 6) {
      return res.status(400).json({ message: 'Temporary password must be at least 6 characters' });
    }

    // Check for duplicate email/ID (excluding current employee)
    if (cleanEmail && cleanEmail !== employee.email) {
      const emailExists = await Employee.findOne({ email: cleanEmail, _id: { $ne: req.params.id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    if (cleanEmpId && cleanEmpId !== employee.employeeId) {
      const idExists = await Employee.findOne({ employeeId: cleanEmpId, _id: { $ne: req.params.id } });
      if (idExists) {
        return res.status(400).json({ message: 'Employee ID already in use' });
      }
    }

    if (cleanEmpId) employee.employeeId = cleanEmpId;
    if (cleanEmail) employee.email = cleanEmail;
    if (newTempPassword) employee.password = newTempPassword;

    await employee.save();

    const employeeData = employee.toObject();
    delete employeeData.password;

    let emailResult = { sent: false, provider: null, reason: null };
    if (newTempPassword) {
      emailResult = await notifyEmployeeCredentials({
        req,
        employee,
        temporaryPassword: newTempPassword,
        isPasswordReset: true
      });
    }

    res.json({
      ...employeeData,
      emailAttempted: Boolean(newTempPassword),
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null
    });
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

    let emailResult = { sent: false, provider: null, reason: null };
    if (newTempPassword) {
      emailResult = await notifyEmployeeCredentials({
        req,
        employee,
        temporaryPassword: newTempPassword,
        isPasswordReset: true
      });
    }

    res.json({
      ...employeeData,
      emailAttempted: Boolean(newTempPassword),
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
