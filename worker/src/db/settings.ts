import type { AppBindings } from '../types';
import { mapPlatformSettings, type PlatformSettingsDoc } from './mappers';

export const DEFAULT_SETTINGS_ID = 'default';

export async function getPlatformSettings(env: AppBindings): Promise<PlatformSettingsDoc> {
  const row = await env.DB.prepare('SELECT * FROM platform_settings WHERE id = ? LIMIT 1')
    .bind(DEFAULT_SETTINGS_ID)
    .first<Record<string, unknown>>();

  if (row) {
    return mapPlatformSettings(row);
  }

  const now = new Date().toISOString();
  const defaultSaveDb = String(env.SAVE_TIMESHEET_FILES_TO_DB ?? 'true') !== 'false' ? 1 : 0;
  const defaultFrom = env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us';
  const defaultTo = env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us';
  const defaultCc = env.TIMESHEET_EMAIL_CC || '';

  await env.DB.prepare(
    `INSERT INTO platform_settings
     (id, save_reports_to_database, send_reports_via_email, timesheet_email_from, timesheet_email_to, timesheet_email_cc, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(DEFAULT_SETTINGS_ID, defaultSaveDb, 1, defaultFrom, defaultTo, defaultCc, now, now)
    .run();

  return {
    _id: DEFAULT_SETTINGS_ID,
    id: DEFAULT_SETTINGS_ID,
    saveReportsToDatabase: defaultSaveDb === 1,
    sendReportsViaEmail: true,
    timesheetEmailFrom: defaultFrom,
    timesheetEmailTo: defaultTo,
    timesheetEmailCc: defaultCc,
    createdAt: now,
    updatedAt: now
  };
}
