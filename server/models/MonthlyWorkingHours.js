const supabaseDb = require('../config/supabaseDb');
module.exports = supabaseDb.getModel('MonthlyWorkingHours');
