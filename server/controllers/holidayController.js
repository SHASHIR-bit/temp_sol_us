const Holiday = require('../models/Holiday');
const MonthlyWorkingHours = require('../models/MonthlyWorkingHours');
const { getMonthRangeUtc, parseCalendarRange, eachUtcDay } = require('../utils/dateUtils');

exports.getHolidays = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = {};
    if (month && year) {
      const { startDate, endDate } = getMonthRangeUtc(year, month);
      query.date = { $gte: startDate, $lte: endDate };
    }
    const holidays = await Holiday.find(query).sort({ date: 1 });
    res.json(holidays);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addHoliday = async (req, res) => {
  try {
    const { date, endDate, description, skipWeekends } = req.body;
    const range = parseCalendarRange(date, endDate, 62);
    const cleanDesc = description ? String(description).trim() || 'Holiday' : 'Holiday';
    const shouldSkipWeekends = skipWeekends === true || skipWeekends === 'true';

    if (!range.isMultiDay) {
      const { noonUtc, dayStartUtc, dayEndUtc } = range.from;
      const existing = await Holiday.findOne({
        date: { $gte: dayStartUtc, $lt: dayEndUtc }
      });
      if (existing) return res.status(400).json({ message: 'Holiday already exists for this date' });
      const holiday = await Holiday.create({ date: noonUtc, description: cleanDesc });
      return res.status(201).json(holiday);
    }

    const existingList = await Holiday.find({
      date: { $gte: range.rangeStartUtc, $lte: range.rangeEndUtc }
    });
    const existingDates = new Set(
      existingList.map((row) => {
        const d = new Date(row.date);
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      })
    );

    const days = eachUtcDay(range.from, range.to);
    const toCreate = [];
    let skippedExisting = 0;
    let skippedWeekends = 0;

    for (const day of days) {
      if (existingDates.has(day.isoDate)) {
        skippedExisting += 1;
        continue;
      }
      if (shouldSkipWeekends && (day.utcDay === 0 || day.utcDay === 6)) {
        skippedWeekends += 1;
        continue;
      }
      toCreate.push(day);
    }

    if (toCreate.length === 0) {
      return res.status(400).json({
        message: 'No eligible new dates in selected range (already marked as holidays or excluded weekends).'
      });
    }

    for (const day of toCreate) {
      await Holiday.create({ date: day.noonUtc, description: cleanDesc });
    }

    res.status(201).json({
      message: `Marked ${toCreate.length} holiday day(s) cleanly`,
      count: toCreate.length,
      skippedExisting,
      skippedWeekends
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) return res.status(404).json({ message: 'Holiday not found' });
    await Holiday.findByIdAndDelete(req.params.id);
    res.json({ message: 'Holiday deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMonthlyWorkingHours = async (req, res) => {
  try {
    const m = parseInt(req.query.month) || new Date().getMonth() + 1;
    const y = parseInt(req.query.year) || new Date().getFullYear();
    let record = await MonthlyWorkingHours.findOne({ month: m, year: y });
    if (!record) {
      const daysInMonth = new Date(y, m, 0).getDate();
      let weekdays = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const dow = new Date(y, m - 1, d).getDay();
        if (dow !== 0 && dow !== 6) weekdays++;
      }
      record = { month: m, year: y, totalHours: weekdays * 8, isDefault: true };
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.overrideMonthlyHours = async (req, res) => {
  try {
    const { month, year, totalHours } = req.body;
    let record = await MonthlyWorkingHours.findOne({ month, year });
    if (record) {
      record.totalHours = totalHours;
      await record.save();
    } else {
      record = await MonthlyWorkingHours.create({ month, year, totalHours });
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
