export interface ParsedCalendarDate {
  year: number;
  month: number;
  day: number;
  isoDate: string;
  noonUtcIso: string;
  dayStartUtcIso: string;
  dayEndUtcIso: string;
  utcDay: number;
}

export interface ParsedCalendarRange {
  from: ParsedCalendarDate;
  to: ParsedCalendarDate;
  dayCount: number;
  isMultiDay: boolean;
  rangeStartUtcIso: string;
  rangeEndUtcIso: string;
}

export class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function normalizeUtcIso(val: string | number | Date | null | undefined): string | null {
  if (val === null || val === undefined || val === '') return null;
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function parseCalendarDate(input: string | Date): ParsedCalendarDate {
  const str = String(input || '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);

  let year: number;
  let month: number;
  let day: number;

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      throw new ValidationError('Invalid date format');
    }
    year = parsed.getUTCFullYear();
    month = parsed.getUTCMonth() + 1;
    day = parsed.getUTCDate();
  }

  const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
  if (Number.isNaN(noonUtc.getTime())) {
    throw new ValidationError('Invalid date format');
  }

  return {
    year,
    month,
    day,
    isoDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    noonUtcIso: noonUtc.toISOString(),
    dayStartUtcIso: new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0)).toISOString(),
    dayEndUtcIso: new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0, 0)).toISOString(),
    utcDay: noonUtc.getUTCDay()
  };
}

export function getMonthRangeUtcIso(year: number | string, month: number | string): { startIso: string; endIso: string } {
  const y = Number(year);
  const m = Number(month);
  return {
    startIso: new Date(Date.UTC(y, m - 1, 1, 0, 0, 0, 0)).toISOString(),
    endIso: new Date(Date.UTC(y, m, 0, 23, 59, 59, 999)).toISOString()
  };
}

export function parseCalendarRange(startInput: unknown, endInput?: unknown, maxDays = 366): ParsedCalendarRange {
  if (!startInput || typeof startInput !== 'string' && !(startInput instanceof Date)) {
    throw new ValidationError('Start date is required');
  }

  const from = parseCalendarDate(startInput as string | Date);
  const hasEnd = endInput !== undefined && endInput !== null && String(endInput).trim() !== '';
  const to = hasEnd ? parseCalendarDate(String(endInput)) : from;

  const fromMs = new Date(from.noonUtcIso).getTime();
  const toMs = new Date(to.noonUtcIso).getTime();
  const dayCount = Math.round((toMs - fromMs) / 86400000) + 1;

  if (dayCount < 1) {
    throw new ValidationError('To Date cannot be earlier than From Date');
  }
  if (dayCount > maxDays) {
    throw new ValidationError(`Selected range cannot exceed ${maxDays} days`);
  }

  return {
    from,
    to,
    dayCount,
    isMultiDay: dayCount > 1,
    rangeStartUtcIso: from.dayStartUtcIso,
    rangeEndUtcIso: new Date(Date.UTC(to.year, to.month - 1, to.day, 23, 59, 59, 999)).toISOString()
  };
}

export function eachUtcDay(fromParsed: ParsedCalendarDate, toParsed: ParsedCalendarDate): ParsedCalendarDate[] {
  const days: ParsedCalendarDate[] = [];
  const totalDays = Math.round(
    (new Date(toParsed.noonUtcIso).getTime() - new Date(fromParsed.noonUtcIso).getTime()) / 86400000
  ) + 1;

  for (let offset = 0; offset < totalDays; offset += 1) {
    const noonUtc = new Date(Date.UTC(fromParsed.year, fromParsed.month - 1, fromParsed.day + offset, 12, 0, 0, 0));
    const y = noonUtc.getUTCFullYear();
    const m = noonUtc.getUTCMonth() + 1;
    const d = noonUtc.getUTCDate();
    days.push({
      year: y,
      month: m,
      day: d,
      isoDate: `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      noonUtcIso: noonUtc.toISOString(),
      dayStartUtcIso: new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0)).toISOString(),
      dayEndUtcIso: new Date(Date.UTC(y, m - 1, d + 1, 0, 0, 0, 0)).toISOString(),
      utcDay: noonUtc.getUTCDay()
    });
  }
  return days;
}

/**
 * Resolves an optional manual posting date (YYYY-MM-DD or ISO datetime string)
 * into a UTC ISO timestamp. Calendar dates are anchored around 12:xx UTC so all
 * common timezones render the exact entered calendar date while preserving intra-day order.
 */
export function resolvePostingTimestamp(input: unknown): string | null {
  if (input === undefined || input === null) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]);
    const day = Number(ymd[3]);
    const now = new Date();
    const anchored = new Date(
      Date.UTC(year, month - 1, day, 12, now.getUTCMinutes(), now.getUTCSeconds(), now.getUTCMilliseconds())
    );
    if (
      Number.isNaN(anchored.getTime()) ||
      anchored.getUTCFullYear() !== year ||
      anchored.getUTCMonth() !== month - 1 ||
      anchored.getUTCDate() !== day
    ) {
      throw new ValidationError('Invalid posting date. Please enter a valid calendar date.');
    }
    return anchored.toISOString();
  }

  const normalized = normalizeUtcIso(raw);
  if (!normalized) {
    throw new ValidationError('Invalid posting date format.');
  }
  return normalized;
}
