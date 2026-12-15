const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const TimesheetEntry = require('../models/TimesheetEntry');
const { resolveFileUrl } = require('../config/supabaseStorage');
const { getMonthRangeUtc, parseCalendarRange, buildOverlapDateFilter } = require('../utils/dateUtils');
const { getPlatformSettings } = require('../utils/platformSettingsHelper');
const { isEmailProviderConfigured } = require('../utils/emailService');

exports.createAdmin = async (req, res) => {
  try {
    const { firstName, lastName, email, designation, password, confirmPassword } = req.body;

    if (!firstName || !email || !password) {
      return res.status(400).json({ message: 'First name, email, and password are required' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Admin with this email already exists' });

    const name = `${firstName} ${lastName || ''}`.trim();
    const admin = await Admin.create({
      firstName, lastName, name,
      email: email.toLowerCase(),
      designation, password
    });

    const adminData = admin.toObject();
    delete adminData.password;

    res.status(201).json({ admin: adminData, message: 'Admin created successfully! A verification email has been sent.' });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();
    const currentYear = new Date().getFullYear();

    // 1. All Entries across the company
    const allEntries = await TimesheetEntry.find().populate('employeeId', 'firstName lastName employeeId');

    // 2. Company Lifetime Hours
    const companyLifetimeHours = allEntries.reduce((sum, e) => sum + e.workingHours, 0);

    // Average per employee
    const averageHoursPerEmployee = totalEmployees > 0 ? (companyLifetimeHours / totalEmployees).toFixed(1) : 0;

    // 3. Employee Leaderboard (Total hours per employee)
    const employeeMap = {};
    const yearMonthlyTrendMap = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0, 10:0, 11:0, 12:0 };

    allEntries.forEach(entry => {
      // Monthly Trend for the company
      const d = new Date(entry.date);
      if (d.getUTCFullYear() === currentYear) {
        yearMonthlyTrendMap[d.getUTCMonth() + 1] += entry.workingHours;
      }

      // Leaderboard mapping
      const fullName = entry.employeeId
        ? [entry.employeeId.firstName, entry.employeeId.lastName].filter(Boolean).join(' ').trim() || entry.employeeId.employeeId
        : 'Unknown';
      const empKey = fullName || 'Unknown';
      
      employeeMap[empKey] = (employeeMap[empKey] || 0) + entry.workingHours;
    });

    // Sort leaderboard
    const sortedLeaderboard = Object.entries(employeeMap)
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);

    const top5Employees = sortedLeaderboard.slice(0, 5);
    const highestContributor = top5Employees.length > 0 ? top5Employees[0] : null;

    res.json({ 
      totalEmployees,
      companyLifetimeHours,
      averageHoursPerEmployee: parseFloat(averageHoursPerEmployee),
      highestContributor: highestContributor ? highestContributor.name : 'N/A',
      highestContributorHours: highestContributor ? highestContributor.hours : 0,
      currentYearTrend: Object.values(yearMonthlyTrendMap),
      top5Leaderboard: top5Employees
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getReports = async (req, res) => {
  try {
    const { employeeId, month, year, fromDate, toDate } = req.query;
    if (!employeeId) return res.status(400).json({ message: 'Employee ID is required' });

    const employee = await Employee.findOne({ employeeId }).select('-password');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    let startDate;
    let endDate;
    let meta = {};

    if (fromDate) {
      const range = parseCalendarRange(fromDate, toDate || fromDate);
      startDate = range.rangeStartUtc;
      endDate = range.rangeEndUtc;
      meta = { fromDate: range.from.isoDate, toDate: range.to.isoDate, dayCount: range.dayCount };
    } else {
      const m = parseInt(month) || new Date().getUTCMonth() + 1;
      const y = parseInt(year) || new Date().getUTCFullYear();
      ({ startDate, endDate } = getMonthRangeUtc(y, m));
      meta = { month: m, year: y };
    }

    const entries = await TimesheetEntry.find({
      employeeId,
      ...buildOverlapDateFilter(startDate, endDate)
    }).sort({ date: 1 });

    const resolvedEntries = await Promise.all(
      entries.map(async (e) => {
        const obj = e.toObject ? e.toObject() : { ...e };
        if (obj.fileUrl) {
          obj.fileUrl = await resolveFileUrl(obj.fileUrl);
        }
        return obj;
      })
    );

    const totalHours = resolvedEntries.reduce((sum, e) => sum + (Number(e.workingHours) || 0), 0);
    const daysWorked = resolvedEntries.filter(e => (Number(e.workingHours) || 0) > 0).length;
    const rangeReportsCount = resolvedEntries.filter(e => Boolean(e.endDate)).length;

    res.json({
      employee,
      entries: resolvedEntries,
      totalHours,
      daysWorked,
      rangeReportsCount,
      ...meta
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getPlatformSettings = async (req, res) => {
  try {
    const settings = await getPlatformSettings();
    res.json({
      saveReportsToDatabase: Boolean(settings.saveReportsToDatabase),
      sendReportsViaEmail: Boolean(settings.sendReportsViaEmail),
      timesheetEmailFrom: settings.timesheetEmailFrom || 'timesheets@solvency.us',
      timesheetEmailTo: settings.timesheetEmailTo || 'timesheets@solvency.us',
      timesheetEmailCc: settings.timesheetEmailCc || '',
      emailProviderConfigured: isEmailProviderConfigured()
    });
  } catch (error) {
    console.error('Get platform settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updatePlatformSettings = async (req, res) => {
  try {
    const {
      saveReportsToDatabase,
      sendReportsViaEmail,
      timesheetEmailFrom,
      timesheetEmailTo,
      timesheetEmailCc
    } = req.body;

    const settings = await getPlatformSettings();

    const nextSaveDb =
      typeof saveReportsToDatabase === 'boolean'
        ? saveReportsToDatabase
        : Boolean(settings.saveReportsToDatabase);
    const nextSendEmail =
      typeof sendReportsViaEmail === 'boolean'
        ? sendReportsViaEmail
        : Boolean(settings.sendReportsViaEmail);

    if (!nextSaveDb && !nextSendEmail) {
      return res.status(400).json({
        message: 'At least one destination (Database or Email) must remain enabled.'
      });
    }

    settings.saveReportsToDatabase = nextSaveDb;
    settings.sendReportsViaEmail = nextSendEmail;
    if (timesheetEmailFrom !== undefined && String(timesheetEmailFrom).trim()) {
      settings.timesheetEmailFrom = String(timesheetEmailFrom).trim();
    }
    if (timesheetEmailTo !== undefined && String(timesheetEmailTo).trim()) {
      settings.timesheetEmailTo = String(timesheetEmailTo).trim();
    }
    if (timesheetEmailCc !== undefined) {
      settings.timesheetEmailCc = String(timesheetEmailCc).trim();
    }

    await settings.save();

    res.json({
      saveReportsToDatabase: Boolean(settings.saveReportsToDatabase),
      sendReportsViaEmail: Boolean(settings.sendReportsViaEmail),
      timesheetEmailFrom: settings.timesheetEmailFrom,
      timesheetEmailTo: settings.timesheetEmailTo,
      timesheetEmailCc: settings.timesheetEmailCc || '',
      emailProviderConfigured: isEmailProviderConfigured(),
      message: 'Platform settings updated successfully'
    });
  } catch (error) {
    console.error('Update platform settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
