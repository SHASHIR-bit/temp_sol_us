// Parse calendar dates ("YYYY-MM-DD" or ISO strings) safely without server-timezone shifts
function parseCalendarDate(input) {
  const str = String(input || '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);

  let year, month, day;
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    const parsed = new Date(input);
    year = parsed.getUTCFullYear();
    month = parsed.getUTCMonth() + 1;
    day = parsed.getUTCDate();
  }

  return {
    year,
    month,
    day,
    isoDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    // Noon UTC avoids backward/forward date shifts across all global client timezones (UTC-11 to UTC+11)
    noonUtc: new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0)),
    dayStartUtc: new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0)),
    dayEndUtc: new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0, 0))
  };
}

function getMonthRangeUtc(year, month) {
  const y = Number(year);
  const m = Number(month);
  return {
    startDate: new Date(Date.UTC(y, m - 1, 1, 0, 0, 0, 0)),
    endDate: new Date(Date.UTC(y, m, 0, 23, 59, 59, 999))
  };
}

/**
 * Parses and validates an inclusive calendar date range ("YYYY-MM-DD").
 * When endInput is omitted, returns a 1-day range matching startInput.
 */
function parseCalendarRange(startInput, endInput, maxDays = 366) {
  if (!startInput) {
    const err = new Error('Start date is required');
    err.statusCode = 400;
    throw err;
  }

  const from = parseCalendarDate(startInput);
  const to = endInput ? parseCalendarDate(endInput) : from;

  if (Number.isNaN(from.noonUtc.getTime()) || Number.isNaN(to.noonUtc.getTime())) {
    const err = new Error('Invalid date format');
    err.statusCode = 400;
    throw err;
  }

  const dayCount = Math.round((to.noonUtc.getTime() - from.noonUtc.getTime()) / 86400000) + 1;
  if (dayCount < 1) {
    const err = new Error('To Date cannot be earlier than From Date');
    err.statusCode = 400;
    throw err;
  }
  if (dayCount > maxDays) {
    const err = new Error(`Selected range cannot exceed ${maxDays} days`);
    err.statusCode = 400;
    throw err;
  }

  return {
    from,
    to,
    dayCount,
    isMultiDay: dayCount > 1,
    rangeStartUtc: from.dayStartUtc,
    rangeEndUtc: new Date(Date.UTC(to.year, to.month - 1, to.day, 23, 59, 59, 999))
  };
}

function eachUtcDay(fromParsed, toParsed) {
  const days = [];
  const totalDays = Math.round((toParsed.noonUtc.getTime() - fromParsed.noonUtc.getTime()) / 86400000) + 1;
  for (let offset = 0; offset < totalDays; offset += 1) {
    const noonUtc = new Date(Date.UTC(fromParsed.year, fromParsed.month - 1, fromParsed.day + offset, 12, 0, 0, 0));
    const y = noonUtc.getUTCFullYear();
    const m = noonUtc.getUTCMonth() + 1;
    const d = noonUtc.getUTCDate();
    days.push({
      noonUtc,
      dayStartUtc: new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0)),
      dayEndUtc: new Date(Date.UTC(y, m - 1, d + 1, 0, 0, 0, 0)),
      utcDay: noonUtc.getUTCDay(),
      isoDate: `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    });
  }
  return days;
}

/**
 * Interval-overlap query filter for entries spanning [date .. COALESCE(endDate, date)].
 */
function buildOverlapDateFilter(rangeStart, rangeEnd) {
  return {
    date: { $lte: rangeEnd },
    $or: [
      { date: { $gte: rangeStart } },
      { endDate: { $gte: rangeStart } }
    ]
  };
}

module.exports = {
  parseCalendarDate,
  getMonthRangeUtc,
  parseCalendarRange,
  eachUtcDay,
  buildOverlapDateFilter
};
