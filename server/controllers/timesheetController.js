const TimesheetEntry = require('../models/TimesheetEntry');
const Holiday = require('../models/Holiday');
const Employee = require('../models/Employee');
const MonthlyWorkingHours = require('../models/MonthlyWorkingHours');
const { uploadToStorage, resolveFileUrl, deleteFromStorage } = require('../config/supabaseStorage');
const { parseCalendarDate, getMonthRangeUtc, parseCalendarRange, eachUtcDay, buildOverlapDateFilter } = require('../utils/dateUtils');
const { sendTimesheetReportEmail } = require('../utils/emailService');
const { getPlatformSettings } = require('../utils/platformSettingsHelper');

// Get timesheets (admin: all, employee: own)
exports.getTimesheets = async (req, res) => {
  try {
    const { month, year, fromDate, toDate, employeeId } = req.query;
    let query = {};

    // If employee, only show own entries
    if (req.user.role === 'employee') {
      query.employeeId = req.user.employeeId;
    } else if (employeeId) {
      query.employeeId = employeeId;
    }

    // Filter by explicit date range or month/year including spanning range reports
    if (fromDate) {
      const range = parseCalendarRange(fromDate, toDate || fromDate);
      Object.assign(query, buildOverlapDateFilter(range.rangeStartUtc, range.rangeEndUtc));
    } else if (month && year) {
      const { startDate, endDate } = getMonthRangeUtc(year, month);
      Object.assign(query, buildOverlapDateFilter(startDate, endDate));
    }

    const timesheets = await TimesheetEntry.find(query).sort({ date: -1 });
    const resolved = await Promise.all(
      timesheets.map(async (entry) => {
        const obj = entry.toObject ? entry.toObject() : { ...entry };
        if (obj.fileUrl) {
          obj.fileUrl = await resolveFileUrl(obj.fileUrl);
        }
        return obj;
      })
    );
    res.json(resolved);
  } catch (error) {
    console.error('Get timesheets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get admin timesheet overview (all employees summary)
exports.getTimesheetOverview = async (req, res) => {
  try {
    const { month, year, search } = req.query;
    const m = parseInt(month) || new Date().getUTCMonth() + 1;
    const y = parseInt(year) || new Date().getUTCFullYear();

    const { startDate, endDate } = getMonthRangeUtc(y, m);

    // Get all employees
    let employeeQuery = {};
    if (search) {
      employeeQuery = {
        $or: [
          { employeeId: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const employees = await Employee.find(employeeQuery)
      .select('employeeId firstName lastName designation')
      .sort({ createdAt: -1 });

    // Get timesheet data for each employee
    const overview = await Promise.all(employees.map(async (emp) => {
      // Total hours (all time)
      const totalResult = await TimesheetEntry.aggregate([
        { $match: { employeeId: emp.employeeId } },
        { $group: { _id: null, total: { $sum: '$workingHours' } } }
      ]);

      // Current month hours
      const monthResult = await TimesheetEntry.aggregate([
        {
          $match: {
            employeeId: emp.employeeId,
            date: { $gte: startDate, $lte: endDate }
          }
        },
        { $group: { _id: null, total: { $sum: '$workingHours' } } }
      ]);

      return {
        employeeId: emp.employeeId,
        firstName: emp.firstName || 'N/A',
        lastName: emp.lastName || '',
        designation: emp.designation || 'N/A',
        totalHours: totalResult[0]?.total || 0,
        currentMonthHours: monthResult[0]?.total || 0
      };
    }));

    res.json(overview);
  } catch (error) {
    console.error('Get timesheet overview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Submit timesheet entry (supports single-day and multi-day dynamic ranges)
exports.submitTimesheet = async (req, res) => {
  try {
    const { date, endDate, workingHours, skipWeekends } = req.body;
    const employeeId = req.user.employeeId;
    const parsedHours = Number(workingHours);

    if (workingHours === undefined || workingHours === null || workingHours === '' || Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 24) {
      return res.status(400).json({ message: 'Working hours must be between 0 and 24' });
    }

    const range = parseCalendarRange(date, endDate);

    // Single-day submission (preserves exact existing single-day rules)
    if (!range.isMultiDay) {
      const { noonUtc, dayStartUtc, dayEndUtc } = range.from;

      const isHoliday = await Holiday.findOne({
        date: {
          $gte: dayStartUtc,
          $lt: dayEndUtc
        }
      });

      if (isHoliday) {
        return res.status(400).json({ message: 'Cannot log hours on a holiday' });
      }

      const existingEntry = await TimesheetEntry.findOne({
        employeeId,
        endDate: null,
        date: {
          $gte: dayStartUtc,
          $lt: dayEndUtc
        }
      });

      if (existingEntry) {
        existingEntry.date = noonUtc;
        existingEntry.workingHours = parsedHours;
        await existingEntry.save();
        return res.json(existingEntry);
      }

      const entry = await TimesheetEntry.create({
        employeeId,
        date: noonUtc,
        endDate: null,
        workingHours: parsedHours
      });

      return res.status(201).json(entry);
    }

    // Multi-day range hours submission: upsert daily hours per eligible workday
    const shouldSkipWeekends = skipWeekends !== false && skipWeekends !== 'false';
    const holidays = await Holiday.find({
      date: {
        $gte: range.rangeStartUtc,
        $lte: range.rangeEndUtc
      }
    });
    const holidayDates = new Set(
      (holidays || []).map((h) => {
        const d = new Date(h.date);
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      })
    );

    const days = eachUtcDay(range.from, range.to);
    const eligibleDays = [];
    let skippedHolidays = 0;
    let skippedWeekends = 0;

    for (const day of days) {
      if (holidayDates.has(day.isoDate)) {
        skippedHolidays += 1;
        continue;
      }
      if (shouldSkipWeekends && (day.utcDay === 0 || day.utcDay === 6)) {
        skippedWeekends += 1;
        continue;
      }
      eligibleDays.push(day);
    }

    if (eligibleDays.length === 0) {
      return res.status(400).json({
        message: 'No eligible working days found in the selected range (all days are holidays or weekends).'
      });
    }

    const existingDaily = await TimesheetEntry.find({
      employeeId,
      endDate: null,
      date: {
        $gte: range.rangeStartUtc,
        $lte: range.rangeEndUtc
      }
    });
    const existingByIso = new Map();
    for (const item of existingDaily || []) {
      const d = new Date(item.date);
      const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      existingByIso.set(iso, item);
    }

    const savedEntries = [];
    for (const day of eligibleDays) {
      const match = existingByIso.get(day.isoDate);
      if (match) {
        match.date = day.noonUtc;
        match.workingHours = parsedHours;
        await match.save();
        savedEntries.push(match);
      } else {
        const created = await TimesheetEntry.create({
          employeeId,
          date: day.noonUtc,
          endDate: null,
          workingHours: parsedHours
        });
        savedEntries.push(created);
      }
    }

    res.status(201).json({
      message: `Logged ${parsedHours} hrs/day across ${savedEntries.length} day(s)`,
      count: savedEntries.length,
      totalHoursLogged: parsedHours * savedEntries.length,
      skippedHolidays,
      skippedWeekends,
      entries: savedEntries
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    console.error('Submit timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update timesheet entry
exports.updateTimesheet = async (req, res) => {
  try {
    const { workingHours } = req.body;
    const entry = await TimesheetEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ message: 'Timesheet entry not found' });
    }

    // Only allow employee to edit own entries
    if (req.user.role === 'employee' && entry.employeeId !== req.user.employeeId) {
      return res.status(403).json({ message: 'Not authorized to edit this entry' });
    }

    entry.workingHours = workingHours;
    await entry.save();

    res.json(entry);
  } catch (error) {
    console.error('Update timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete timesheet entry
exports.deleteTimesheet = async (req, res) => {
  try {
    const entry = await TimesheetEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ message: 'Timesheet entry not found' });
    }

    if (req.user.role === 'employee' && entry.employeeId !== req.user.employeeId) {
      return res.status(403).json({ message: 'Not authorized to delete this entry' });
    }

    if (entry.fileUrl) {
      await deleteFromStorage(entry.fileUrl);
    }

    await TimesheetEntry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('Delete timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Upload file for a single day or dynamic multi-day report range
exports.uploadFile = async (req, res) => {
  try {
    const startInput = req.body.date || req.body.fromDate;
    const endInput = req.body.endDate || req.body.toDate;
    const reportTitle = String(req.body.reportTitle || '').trim().slice(0, 120);
    const rawFormHours = req.body.loggedHours ?? req.body.workingHours;
    const parsedFormHours =
      rawFormHours !== undefined && rawFormHours !== null && String(rawFormHours).trim() !== ''
        ? Number(rawFormHours)
        : NaN;
    const explicitFormHours =
      !Number.isNaN(parsedFormHours) && parsedFormHours >= 0 && parsedFormHours <= 744
        ? Number(parsedFormHours.toFixed(2))
        : null;
    const employeeId = req.user.employeeId;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const range = parseCalendarRange(startInput, endInput);
    const { noonUtc, dayStartUtc, dayEndUtc } = range.from;

    // For single-day upload, attach to existing daily entry if one exists; for multi-day ranges, keep as dedicated spanning range report
    let entry = null;
    if (!range.isMultiDay) {
      entry = await TimesheetEntry.findOne({
        employeeId,
        endDate: null,
        date: {
          $gte: dayStartUtc,
          $lt: dayEndUtc
        }
      });
    }

    // Sum all logged daily hours overlapping the uploaded day/range so email notification shows accurate hours
    const periodDailyEntries = await TimesheetEntry.find({
      employeeId,
      endDate: null,
      date: {
        $gte: range.rangeStartUtc,
        $lte: range.rangeEndUtc
      }
    });
    const dbPeriodHours = Number(
      periodDailyEntries.reduce((sum, item) => sum + (Number(item.workingHours) || 0), 0).toFixed(2)
    );
    const loggedDaysCount = periodDailyEntries.filter((item) => (Number(item.workingHours) || 0) > 0).length;
    const resolvedLoggedHours =
      dbPeriodHours > 0
        ? dbPeriodHours
        : explicitFormHours !== null && explicitFormHours > 0
          ? explicitFormHours
          : 0;

    const employee = await Employee.findOne({ employeeId }).select('-password');

    const settings = await getPlatformSettings();
    const saveToSupabase = Boolean(settings.saveReportsToDatabase);
    const sendViaEmail = Boolean(settings.sendReportsViaEmail);

    if (!saveToSupabase && !sendViaEmail) {
      return res.status(400).json({
        message: 'Report upload is disabled in Platform Settings (enable Database or Email).'
      });
    }

    const calendarPeriodLabel = range.isMultiDay
      ? `${range.from.isoDate} to ${range.to.isoDate} (${range.dayCount} days)`
      : range.from.isoDate;

    // 1. Primary transfer: send email FIRST before saving to Supabase (when enabled)
    let emailResult = { sent: false, provider: null, reason: 'Email transfer disabled in Platform Settings' };
    if (sendViaEmail) {
      emailResult = await sendTimesheetReportEmail({
        employee,
        entry: {
          employeeId,
          date: noonUtc,
          endDate: range.isMultiDay ? range.to.noonUtc : null,
          workingHours: resolvedLoggedHours,
          fileName: req.file.originalname,
          reportTitle
        },
        file: req.file,
        calendarDate: calendarPeriodLabel,
        reportTitle,
        isMultiDay: range.isMultiDay,
        loggedDaysCount,
        fromEmail: settings.timesheetEmailFrom,
        toEmail: settings.timesheetEmailTo,
        ccEmail: settings.timesheetEmailCc
      });
    }

    if (!saveToSupabase) {
      if (sendViaEmail && !emailResult.sent) {
        return res.status(503).json({
          message: emailResult.reason || 'Failed to send report email while Database saving is disabled'
        });
      }
      return res.json({
        employeeId,
        date: noonUtc,
        endDate: range.isMultiDay ? range.to.noonUtc : null,
        dayCount: range.dayCount,
        loggedHours: resolvedLoggedHours,
        loggedDaysCount,
        reportTitle,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        emailSent: Boolean(emailResult.sent),
        emailEnabled: sendViaEmail,
        emailProvider: emailResult.provider || null,
        savedToStorage: false
      });
    }

    // 2. Save file to Supabase Storage and record metadata in Supabase Postgres
    const storedUrl = await uploadToStorage(req.file, `timesheets/${employeeId}`);

    if (entry) {
      const previousUrl = entry.fileUrl;
      entry.date = noonUtc;
      entry.endDate = null;
      if ((Number(entry.workingHours) || 0) === 0 && explicitFormHours !== null && explicitFormHours <= 24) {
        entry.workingHours = explicitFormHours;
      }
      entry.fileUrl = storedUrl;
      entry.fileName = req.file.originalname;
      entry.fileType = req.file.mimetype;
      if (reportTitle) entry.reportTitle = reportTitle;
      await entry.save();
      if (previousUrl && previousUrl !== storedUrl) {
        await deleteFromStorage(previousUrl);
      }
    } else {
      const singleDayInsertHours =
        !range.isMultiDay && explicitFormHours !== null && explicitFormHours <= 24
          ? explicitFormHours
          : 0;
      entry = await TimesheetEntry.create({
        employeeId,
        date: noonUtc,
        endDate: range.isMultiDay ? range.to.noonUtc : null,
        workingHours: singleDayInsertHours,
        fileUrl: storedUrl,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        reportTitle
      });
    }

    const result = entry.toObject ? entry.toObject() : { ...entry };
    result.fileUrl = await resolveFileUrl(result.fileUrl);

    res.json({
      ...result,
      dayCount: range.dayCount,
      loggedHours: resolvedLoggedHours,
      loggedDaysCount,
      emailSent: emailResult.sent,
      emailProvider: emailResult.provider || null,
      emailMessage: emailResult.reason || null,
      savedToStorage: true
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    console.error('Upload file error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get employee stats (for dashboard)
exports.getEmployeeStats = async (req, res) => {
  try {
    const employeeId = req.user.employeeId;
    const currentYear = new Date().getFullYear();

    // 1. Total Lifetime Hours
    const totalResult = await TimesheetEntry.aggregate([
      { $match: { employeeId } },
      { $group: { _id: null, total: { $sum: '$workingHours' } } }
    ]);
    const totalWorkingHours = totalResult[0]?.total || 0;

    // 2. All entries for analysis
    const allEntries = await TimesheetEntry.find({ employeeId }).sort({ date: 1 });

    // 3. Monthly Analysis (Group by Month-Year)
    const monthlyMap = {};
    const yearMonthlyTrendMap = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0, 10:0, 11:0, 12:0 };

    allEntries.forEach(entry => {
      if (entry.workingHours <= 0) return;
      const d = new Date(entry.date);
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const key = `${y}-${m}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + entry.workingHours;
      
      // For current year trend chart
      if (y === currentYear) {
        yearMonthlyTrendMap[m] += entry.workingHours;
      }
    });

    const activeMonthsCount = Object.keys(monthlyMap).length;
    const averageMonthlyPace = activeMonthsCount > 0 ? (totalWorkingHours / activeMonthsCount).toFixed(1) : 0;

    let topPerformingMonth = null;
    let topPerformingMonthHours = 0;
    for (const [key, hours] of Object.entries(monthlyMap)) {
      if (hours > topPerformingMonthHours) {
        topPerformingMonthHours = hours;
        topPerformingMonth = key; // "YYYY-M"
      }
    }

    // Format top month for display
    let topMonthDisplay = 'N/A';
    if (topPerformingMonth) {
      const [y, m] = topPerformingMonth.split('-');
      const date = new Date(y, m - 1, 1);
      topMonthDisplay = date.toLocaleString('default', { month: 'long', year: 'numeric' });
    }

    // 4. Day of Week Analysis
    const dayOfWeekMap = { 0:0, 1:0, 2:0, 3:0, 4:0, 5:0, 6:0 }; // 0=Sun, 1=Mon...
    allEntries.forEach(entry => {
      const day = new Date(entry.date).getUTCDay();
      dayOfWeekMap[day] += entry.workingHours;
    });
    
    // Format for Polar Chart (Mon, Tue, Wed, Thu, Fri, Sat, Sun)
    const dayOfWeekData = [
      dayOfWeekMap[1], // Mon
      dayOfWeekMap[2], // Tue
      dayOfWeekMap[3], // Wed
      dayOfWeekMap[4], // Thu
      dayOfWeekMap[5], // Fri
      dayOfWeekMap[6], // Sat
      dayOfWeekMap[0]  // Sun
    ];

    res.json({
      totalWorkingHours,
      averageMonthlyPace: parseFloat(averageMonthlyPace),
      topPerformingMonth: topMonthDisplay,
      topPerformingMonthHours,
      currentYearTrend: Object.values(yearMonthlyTrendMap),
      dayOfWeekData
    });
  } catch (error) {
    console.error('Get employee stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
