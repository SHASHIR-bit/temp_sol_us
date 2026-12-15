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

/** Format a concise duration badge label for a selected day or date range. */
export function getDurationBadgeText(dayCount) {
  if (dayCount <= 1) return 'Daily';
  if (dayCount === 5) return 'Work Week · 5d';
  if (dayCount === 7) return 'Weekly · 7d';
  if (dayCount >= 28 && dayCount <= 31) return `Monthly · ${dayCount}d`;
  return `Range · ${dayCount}d`;
}

/** Normalize a react-big-calendar slot drag or single-day click into inclusive YYYY-MM-DD bounds. */
export function resolveCalendarSlotRange({ slots, start, end }) {
  let rangeStart;
  let rangeEnd;
  if (Array.isArray(slots) && slots.length > 0) {
    rangeStart = new Date(slots[0].getFullYear(), slots[0].getMonth(), slots[0].getDate());
    const last = slots[slots.length - 1];
    rangeEnd = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  } else {
    rangeStart = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const rawEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    rangeEnd = rawEnd > rangeStart
      ? new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate() - 1)
      : rangeStart;
  }

  if (rangeEnd < rangeStart) {
    [rangeStart, rangeEnd] = [rangeEnd, rangeStart];
  }

  const fromDate = toIsoDateString(rangeStart);
  const toDate = toIsoDateString(rangeEnd);
  return { fromDate, toDate, isMultiDay: toDate > fromDate };
}

/** Compute inclusive range bounds for quick presets ('day' | 'workweek' | 'week' | 'month'). */
export function computePresetDateRange(preset, anchorValue, viewDateValue) {
  const viewDate = parseCalendarDateLocal(viewDateValue || anchorValue);
  const anchor = parseCalendarDateLocal(anchorValue || viewDate);

  if (preset === 'day') {
    const iso = toIsoDateString(anchor);
    return { fromDate: iso, toDate: iso, focusDate: null };
  }
  if (preset === 'workweek') {
    const dow = anchor.getDay();
    const diffToMon = dow === 0 ? -6 : 1 - dow;
    const mon = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + diffToMon);
    const fri = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 4);
    return { fromDate: toIsoDateString(mon), toDate: toIsoDateString(fri), focusDate: mon };
  }
  if (preset === 'week') {
    const sun = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - anchor.getDay());
    const sat = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + 6);
    return { fromDate: toIsoDateString(sun), toDate: toIsoDateString(sat), focusDate: sun };
  }
  const firstOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const lastOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
  return { fromDate: toIsoDateString(firstOfMonth), toDate: toIsoDateString(lastOfMonth), focusDate: null };
}

/** Return React Big Calendar dayPropGetter class highlighting for selected ranges. */
export function getRangeDayProps(date, fromDate, toDate) {
  const iso = toIsoDateString(date);
  if (!fromDate || !toDate) return {};
  if (iso === fromDate || iso === toDate) return { className: 'rbc-range-edge' };
  if (iso > fromDate && iso < toDate) return { className: 'rbc-range-selected' };
  return {};
}
