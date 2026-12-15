import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, protect } from '../middleware/auth';
import { mapHoliday, mapMonthlyWorkingHours } from '../db/mappers';
import { newId } from '../utils/crypto';
import {
  eachUtcDay,
  getMonthRangeUtcIso,
  parseCalendarRange,
  ValidationError
} from '../utils/dateUtils';

const holidayRoutes = new Hono<AppHonoEnv>();

holidayRoutes.get('/', protect, async (c) => {
  try {
    const month = c.req.query('month');
    const year = c.req.query('year');

    const res =
      month && year
        ? (() => {
            const { startIso, endIso } = getMonthRangeUtcIso(year, month);
            return c.env.DB.prepare('SELECT * FROM holidays WHERE date >= ? AND date <= ? ORDER BY date ASC')
              .bind(startIso, endIso)
              .all<Record<string, unknown>>();
          })()
        : c.env.DB.prepare('SELECT * FROM holidays ORDER BY date ASC').all<Record<string, unknown>>();

    const data = await res;
    return c.json((data.results || []).map(mapHoliday));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get holidays error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

holidayRoutes.post('/', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{
      date?: string;
      endDate?: string;
      description?: string;
      skipWeekends?: boolean | string;
    }>();
    if (!body?.date) return c.json({ message: 'Holiday date is required' }, 400);

    const range = parseCalendarRange(body.date, body.endDate, 62);
    const description = body.description ? String(body.description).trim() || 'Holiday' : 'Holiday';
    const shouldSkipWeekends = body.skipWeekends === true || body.skipWeekends === 'true';
    const nowIso = new Date().toISOString();

    if (!range.isMultiDay) {
      const { noonUtcIso, dayStartUtcIso, dayEndUtcIso } = range.from;
      const existing = await c.env.DB.prepare('SELECT id FROM holidays WHERE date >= ? AND date < ? LIMIT 1')
        .bind(dayStartUtcIso, dayEndUtcIso)
        .first();

      if (existing) {
        return c.json({ message: 'Holiday already exists for this date' }, 400);
      }

      const id = newId();
      await c.env.DB.prepare(
        'INSERT INTO holidays (id, date, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      )
        .bind(id, noonUtcIso, description, nowIso, nowIso)
        .run();

      const created = await c.env.DB.prepare('SELECT * FROM holidays WHERE id = ? LIMIT 1')
        .bind(id)
        .first<Record<string, unknown>>();
      return c.json(mapHoliday(created!), 201);
    }

    const existingRes = await c.env.DB.prepare('SELECT date FROM holidays WHERE date >= ? AND date <= ?')
      .bind(range.rangeStartUtcIso, range.rangeEndUtcIso)
      .all<Record<string, unknown>>();

    const existingDates = new Set(
      (existingRes.results || []).map((row) => {
        const d = new Date(String(row.date));
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      })
    );

    const days = eachUtcDay(range.from, range.to);
    const datesToInsert = [];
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
      datesToInsert.push(day);
    }

    if (datesToInsert.length === 0) {
      return c.json(
        { message: 'No eligible new dates in selected range (already marked as holidays or excluded weekends).' },
        400
      );
    }

    const createdIds: string[] = [];
    for (const day of datesToInsert) {
      const id = newId();
      createdIds.push(id);
      await c.env.DB.prepare(
        'INSERT INTO holidays (id, date, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      )
        .bind(id, day.noonUtcIso, description, nowIso, nowIso)
        .run();
    }

    return c.json(
      {
        message: `Marked ${createdIds.length} holiday day(s) cleanly`,
        count: createdIds.length,
        skippedExisting,
        skippedWeekends
      },
      201
    );
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'add holiday error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

holidayRoutes.delete('/:id', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const existing = await c.env.DB.prepare('SELECT id FROM holidays WHERE id = ? LIMIT 1').bind(id).first();
    if (!existing) return c.json({ message: 'Holiday not found' }, 404);

    await c.env.DB.prepare('DELETE FROM holidays WHERE id = ?').bind(id).run();
    return c.json({ message: 'Holiday deleted successfully' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'delete holiday error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

holidayRoutes.get('/working-hours', protect, async (c) => {
  try {
    const m = parseInt(c.req.query('month') || '', 10) || new Date().getUTCMonth() + 1;
    const y = parseInt(c.req.query('year') || '', 10) || new Date().getUTCFullYear();

    const row = await c.env.DB.prepare('SELECT * FROM monthly_working_hours WHERE month = ? AND year = ? LIMIT 1')
      .bind(m, y)
      .first<Record<string, unknown>>();

    if (!row) {
      const daysInMonth = new Date(y, m, 0).getDate();
      let weekdays = 0;
      for (let d = 1; d <= daysInMonth; d += 1) {
        const dow = new Date(y, m - 1, d).getDay();
        if (dow !== 0 && dow !== 6) weekdays += 1;
      }
      return c.json({ month: m, year: y, totalHours: weekdays * 8, isDefault: true });
    }

    return c.json(mapMonthlyWorkingHours(row));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get working hours error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

holidayRoutes.put('/working-hours', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{ month?: number; year?: number; totalHours?: number }>();
    const month = Number(body?.month);
    const year = Number(body?.year);
    const totalHours = Number(body?.totalHours);

    if (!month || !year || Number.isNaN(totalHours) || totalHours < 0) {
      return c.json({ message: 'Valid month, year, and totalHours are required' }, 400);
    }

    const nowIso = new Date().toISOString();
    const existing = await c.env.DB.prepare('SELECT id FROM monthly_working_hours WHERE month = ? AND year = ? LIMIT 1')
      .bind(month, year)
      .first<Record<string, unknown>>();

    if (existing) {
      const id = String(existing.id);
      await c.env.DB.prepare('UPDATE monthly_working_hours SET total_hours = ?, updated_at = ? WHERE id = ?')
        .bind(totalHours, nowIso, id)
        .run();
      const updated = await c.env.DB.prepare('SELECT * FROM monthly_working_hours WHERE id = ? LIMIT 1')
        .bind(id)
        .first<Record<string, unknown>>();
      return c.json(mapMonthlyWorkingHours(updated!));
    }

    const id = newId();
    await c.env.DB.prepare(
      'INSERT INTO monthly_working_hours (id, month, year, total_hours, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(id, month, year, totalHours, nowIso, nowIso)
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM monthly_working_hours WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapMonthlyWorkingHours(created!));
  } catch (err) {
    console.error(JSON.stringify({ message: 'override monthly hours error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default holidayRoutes;
