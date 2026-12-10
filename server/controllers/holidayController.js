const Holiday = require('../models/Holiday');
const MonthlyWorkingHours = require('../models/MonthlyWorkingHours');

exports.getHolidays = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = {};
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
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
    const { date, description } = req.body;
    const holidayDate = new Date(date);
    holidayDate.setHours(0, 0, 0, 0);
    const existing = await Holiday.findOne({
      date: { $gte: holidayDate, $lt: new Date(holidayDate.getTime() + 86400000) }
    });
    if (existing) return res.status(400).json({ message: 'Holiday already exists for this date' });
    const holiday = await Holiday.create({ date: holidayDate, description: description || 'Holiday' });
    res.status(201).json(holiday);
  } catch (error) {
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
