const PlatformSettings = require('../models/PlatformSettings');

const DEFAULT_SETTINGS_ID = 'default';

async function getPlatformSettings() {
  const defaultSaveDb = process.env.SAVE_TIMESHEET_FILES_TO_SUPABASE !== 'false';
  const defaultFrom = process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const defaultTo = process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';
  const defaultCc = process.env.TIMESHEET_EMAIL_CC || '';

  let doc = await PlatformSettings.findById(DEFAULT_SETTINGS_ID);
  if (!doc) {
    doc = await PlatformSettings.create({
      id: DEFAULT_SETTINGS_ID,
      saveReportsToDatabase: defaultSaveDb,
      sendReportsViaEmail: true,
      timesheetEmailFrom: defaultFrom,
      timesheetEmailTo: defaultTo,
      timesheetEmailCc: defaultCc
    });
  }

  return doc;
}

module.exports = {
  DEFAULT_SETTINGS_ID,
  getPlatformSettings
};
