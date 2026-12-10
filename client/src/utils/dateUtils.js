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
