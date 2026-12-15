// Convert stored ISO dates ("YYYY-MM-DD...") into a pure local-timezone Date for calendar rendering
export function parseCalendarDateLocal(value) {
  if (!value) return new Date();
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = new Date(value);
  return new Date(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
}

export function formatCalendarDate(value) {
  return parseCalendarDateLocal(value).toLocaleDateString();
}

export function toIsoDateString(date) {
  const d = parseCalendarDateLocal(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getInclusiveDayCount(fromValue, toValue) {
  if (!fromValue) return 0;
  const start = parseCalendarDateLocal(fromValue);
  const end = toValue ? parseCalendarDateLocal(toValue) : start;
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  return diff > 0 ? diff : 0;
}

export function formatShortDate(value, withYear = false) {
  const d = parseCalendarDateLocal(value);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {})
  });
}

export function formatRangeLabel(startValue, endValue, withYear = false) {
  if (!startValue) return '';
  const startIso = toIsoDateString(startValue);
  const endIso = endValue ? toIsoDateString(endValue) : startIso;
  if (endIso <= startIso) {
    return formatShortDate(startIso, withYear);
  }
  const startYear = parseCalendarDateLocal(startIso).getFullYear();
  const endYear = parseCalendarDateLocal(endIso).getFullYear();
  if (withYear && startYear === endYear) {
    return `${formatShortDate(startIso, false)} – ${formatShortDate(endIso, true)}`;
  }
  return `${formatShortDate(startIso, withYear)} – ${formatShortDate(endIso, withYear)}`;
}
