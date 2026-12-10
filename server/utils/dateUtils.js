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

module.exports = {
  parseCalendarDate,
  getMonthRangeUtc
};
