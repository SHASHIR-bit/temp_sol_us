import { useState, useEffect, useCallback, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { holidayAPI } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../../components/common/Modal';
import {
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlinePlus,
  HiOutlineTrash
} from 'react-icons/hi';
import {
  parseCalendarDateLocal,
  formatCalendarDate,
  toIsoDateString,
  getInclusiveDayCount,
  formatRangeLabel,
  getDurationBadgeText,
  resolveCalendarSlotRange,
  computePresetDateRange,
  getRangeDayProps
} from '../../utils/dateUtils';

const localizer = momentLocalizer(moment);
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function HolidayCalendarEvent({ event }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, overflow: 'hidden' }}>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {event.title}
      </span>
    </div>
  );
}

export default function AdminHolidays() {
  const todayIso = useMemo(() => toIsoDateString(new Date()), []);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [fromDate, setFromDate] = useState(todayIso);
  const [toDate, setToDate] = useState(todayIso);
  const [activePreset, setActivePreset] = useState('day');
  const [description, setDescription] = useState('');
  const [skipWeekends, setSkipWeekends] = useState(false);

  const [allHolidays, setAllHolidays] = useState([]);
  const [workingHours, setWorkingHours] = useState(null);
  const [overrideVal, setOverrideVal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingHours, setSavingHours] = useState(false);
  const [inspectedHoliday, setInspectedHoliday] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const activeMonth = currentDate.getMonth() + 1;
  const activeYear = currentDate.getFullYear();

  const loadData = useCallback(async () => {
    try {
      const [hRes, wRes] = await Promise.all([
        holidayAPI.getAll(),
        holidayAPI.getWorkingHours({ month: activeMonth, year: activeYear })
      ]);
      setAllHolidays(Array.isArray(hRes.data) ? hRes.data : []);
      setWorkingHours(wRes.data);
      setOverrideVal(wRes.data?.totalHours ?? '');
    } catch (err) {
      console.error(err);
      toast.error('Failed to load holidays');
    }
  }, [activeMonth, activeYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedDayCount = useMemo(() => {
    const cnt = getInclusiveDayCount(fromDate, toDate);
    return cnt > 0 ? cnt : 1;
  }, [fromDate, toDate]);

  const isMultiDay = selectedDayCount > 1;

  const holidayIsoSet = useMemo(() => {
    const s = new Set();
    allHolidays.forEach((h) => s.add(toIsoDateString(parseCalendarDateLocal(h.date))));
    return s;
  }, [allHolidays]);

  const eligibleStats = useMemo(() => {
    const start = parseCalendarDateLocal(fromDate);
    let eligible = 0;
    let weekends = 0;
    let existing = 0;
    const cap = Math.min(selectedDayCount, 62);
    for (let i = 0; i < cap; i += 1) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDateString(cur);
      const dow = cur.getDay();
      if (holidayIsoSet.has(iso)) {
        existing += 1;
      } else if (skipWeekends && (dow === 0 || dow === 6)) {
        weekends += 1;
      } else {
        eligible += 1;
      }
    }
    return { eligible, weekends, existing };
  }, [fromDate, selectedDayCount, holidayIsoSet, skipWeekends]);

  const monthHolidays = useMemo(() => {
    return allHolidays.filter((h) => {
      const d = parseCalendarDateLocal(h.date);
      return d.getMonth() + 1 === activeMonth && d.getFullYear() === activeYear;
    });
  }, [allHolidays, activeMonth, activeYear]);

  const applyPreset = (preset) => {
    const { fromDate: nextFrom, toDate: nextTo, focusDate } = computePresetDateRange(preset, fromDate, currentDate);
    setActivePreset(preset);
    setFromDate(nextFrom);
    setToDate(nextTo);
    if (focusDate) setCurrentDate(focusDate);
  };

  const handleManualFromChange = (val) => {
    if (!val) return;
    setFromDate(val);
    setActivePreset('custom');
    if (!toDate || val > toDate) setToDate(val);
    setCurrentDate(parseCalendarDateLocal(val));
  };

  const handleManualToChange = (val) => {
    if (!val) return;
    setToDate(val);
    setActivePreset(val === fromDate ? 'day' : 'custom');
    if (fromDate && val < fromDate) setFromDate(val);
  };

  const handleSelectSlot = (slotInfo) => {
    const { fromDate: startIso, toDate: endIso, isMultiDay: nextMulti } = resolveCalendarSlotRange(slotInfo);
    setFromDate(startIso);
    setToDate(endIso);
    setActivePreset(nextMulti ? 'custom' : 'day');
  };

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    if (!fromDate) {
      toast.error('Select a date or drag across days on the calendar');
      return;
    }
    setSubmitting(true);
    try {
      const res = await holidayAPI.create({
        date: fromDate,
        endDate: isMultiDay ? toDate : undefined,
        description: description.trim() || 'Holiday',
        skipWeekends
      });
      toast.success(res.data?.message || (isMultiDay ? 'Holidays marked for selected range!' : 'Holiday added!'));
      setDescription('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add holiday');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHoliday = async (id) => {
    setDeletingId(id);
    try {
      await holidayAPI.delete(id);
      toast.success('Holiday removed');
      if (inspectedHoliday?._id === id) {
        setInspectedHoliday(null);
      }
      loadData();
    } catch {
      toast.error('Failed to remove holiday');
    } finally {
      setDeletingId('');
    }
  };

  const handleOverrideHours = async () => {
    if (overrideVal === '' || Number.isNaN(Number(overrideVal)) || Number(overrideVal) < 0) {
      toast.error('Enter valid monthly target hours');
      return;
    }
    setSavingHours(true);
    try {
      await holidayAPI.overrideHours({
        month: activeMonth,
        year: activeYear,
        totalHours: parseInt(overrideVal, 10)
      });
      toast.success(`Updated ${MONTHS[activeMonth - 1]} ${activeYear} target hours!`);
      loadData();
    } catch {
      toast.error('Failed to update monthly hours');
    } finally {
      setSavingHours(false);
    }
  };

  const calendarEvents = useMemo(() => {
    return allHolidays.map((h) => {
      const hd = parseCalendarDateLocal(h.date);
      return {
        title: `🏖 ${h.description || 'Holiday'}`,
        start: hd,
        end: hd,
        allDay: true,
        holiday: h
      };
    });
  }, [allHolidays]);

  const eventStyleGetter = () => ({
    style: {
      backgroundColor: '#ef4444',
      color: '#ffffff',
      boxShadow: '0 1px 3px rgba(239, 68, 68, 0.25)'
    }
  });

  const handleJumpMonthYear = (nextMonth, nextYear) => {
    const safeYear = Number(nextYear) || activeYear;
    setCurrentDate(new Date(safeYear, nextMonth - 1, 1));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Holidays</h1>
          <p className="page-subtitle">
            Click or drag across multiple days to configure company holidays and monthly working-hour targets.
          </p>
        </div>
        <span className="period-badge">
          <HiOutlineCalendar size={15} />
          {formatRangeLabel(fromDate, toDate, true)} ({selectedDayCount} {selectedDayCount === 1 ? 'day' : 'days'})
        </span>
      </div>

      {/* Top Stats Strip matching Employee Portal */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">{MONTHS[activeMonth - 1]} Target Hours</div>
            <div className="stat-value green">{workingHours?.totalHours ?? 0} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><HiOutlineCalendar /></div>
          <div className="stat-info">
            <div className="stat-label">Holidays in {MONTHS[activeMonth - 1]}</div>
            <div className="stat-value blue">{monthHolidays.length} {monthHolidays.length === 1 ? 'day' : 'days'}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><HiOutlineCalendar /></div>
          <div className="stat-info">
            <div className="stat-label">Total Configured Holidays</div>
            <div className="stat-value">{allHolidays.length}</div>
          </div>
        </div>
      </div>

      <div className="timesheet-workspace">
        {/* Left: Apple-Style Drag-Selectable Calendar */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="timesheet-hint-bar">
            <span>
              <strong>Tip:</strong> Click any day or <strong>click &amp; drag</strong> across days to mark single or multi-day holidays. Click a red holiday bar to inspect or remove.
            </span>
            <div className="calendar-legend">
              <span className="calendar-legend-item"><i className="legend-dot" style={{ background: '#2563eb' }} />Selected Range</span>
              <span className="calendar-legend-item"><i className="legend-dot" style={{ background: '#ef4444' }} />Holiday</span>
            </div>
          </div>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 486 }}
            date={currentDate}
            onNavigate={(newDate) => setCurrentDate(newDate)}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={(event) => {
              if (event.holiday) setInspectedHoliday(event.holiday);
            }}
            components={{ event: HolidayCalendarEvent }}
            selectable
            popup
            longPressThreshold={120}
            eventPropGetter={eventStyleGetter}
            dayPropGetter={(date) => getRangeDayProps(date, fromDate, toDate)}
            views={['month']}
          />
        </div>

        {/* Right: Period Selection + Add Holiday + Monthly Target Hours */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Card 1: Selected Period & Multi-Day Holiday Creator */}
          <div className="card" style={{ padding: '18px 20px' }}>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <h3 className="card-title">Add Holiday / Range</h3>
              <span className={`badge-pill ${isMultiDay ? 'range' : 'daily'}`}>
                {getDurationBadgeText(selectedDayCount)}
              </span>
            </div>

            <div className="preset-pills" role="group" aria-label="Quick holiday duration presets" style={{ marginBottom: 10 }}>
              <button type="button" className={`preset-pill-btn ${activePreset === 'day' ? 'active' : ''}`} onClick={() => applyPreset('day')}>
                Day
              </button>
              <button type="button" className={`preset-pill-btn ${activePreset === 'workweek' ? 'active' : ''}`} onClick={() => applyPreset('workweek')}>
                Mon–Fri
              </button>
              <button type="button" className={`preset-pill-btn ${activePreset === 'week' ? 'active' : ''}`} onClick={() => applyPreset('week')}>
                Full Week
              </button>
              <button type="button" className={`preset-pill-btn ${activePreset === 'month' ? 'active' : ''}`} onClick={() => applyPreset('month')}>
                Full Month
              </button>
            </div>

            <form onSubmit={handleAddHoliday}>
              <div className="date-range-grid" style={{ marginBottom: 12 }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 12.5, marginBottom: 5 }}>From Date</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => handleManualFromChange(e.target.value)}
                    style={{ padding: '8px 10px' }}
                    required
                  />
                </div>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: 12.5, marginBottom: 5 }}>To Date</label>
                  <input
                    type="date"
                    value={toDate}
                    min={fromDate}
                    onChange={(e) => handleManualToChange(e.target.value)}
                    style={{ padding: '8px 10px' }}
                    required
                  />
                </div>
              </div>

              {isMultiDay && (
                <label className="checkbox-row" style={{ marginBottom: 12 }}>
                  <input
                    type="checkbox"
                    checked={skipWeekends}
                    onChange={(e) => setSkipWeekends(e.target.checked)}
                  />
                  <span>
                    Exclude weekends ({eligibleStats.eligible} day{eligibleStats.eligible === 1 ? '' : 's'} to mark
                    {eligibleStats.existing > 0 ? `, ${eligibleStats.existing} already set` : ''})
                  </span>
                </label>
              )}

              <div className="input-group" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12.5, marginBottom: 5 }}>Holiday Description</label>
                <input
                  type="text"
                  placeholder={isMultiDay ? 'e.g. Winter Break / Year-End Shutdown' : 'e.g. Independence Day'}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={120}
                  style={{ padding: '9px 12px' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={submitting}
              >
                <HiOutlinePlus />
                {submitting
                  ? 'Saving...'
                  : isMultiDay
                    ? `Mark Holidays (${formatRangeLabel(fromDate, toDate)})`
                    : `Add Holiday (${formatRangeLabel(fromDate, toDate)})`}
              </button>
            </form>
          </div>

          {/* Card 2: Monthly Working Hours Override */}
          <div className="card" style={{ padding: '18px 20px' }}>
            <h3 className="card-title" style={{ marginBottom: 12 }}>Monthly Working Hours</h3>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <select
                value={activeMonth}
                onChange={(e) => handleJumpMonthYear(parseInt(e.target.value, 10), activeYear)}
                style={{ flex: 1 }}
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx + 1}>{m}</option>
                ))}
              </select>
              <input
                type="number"
                value={activeYear}
                onChange={(e) => handleJumpMonthYear(activeMonth, e.target.value)}
                style={{ width: 96 }}
              />
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 10 }}>
              Target for <strong>{MONTHS[activeMonth - 1]} {activeYear}</strong>:{' '}
              <strong style={{ color: 'var(--primary)' }}>{workingHours?.totalHours ?? 0} hours</strong>
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                type="number"
                placeholder="Override hours"
                value={overrideVal}
                onChange={(e) => setOverrideVal(e.target.value)}
                min="0"
                style={{ flex: 1 }}
              />
              <button type="button" className="btn btn-primary" onClick={handleOverrideHours} disabled={savingHours}>
                {savingHours ? 'Saving...' : 'Override'}
              </button>
            </div>
          </div>

          {/* Card 3: Marked Holidays in Current Month */}
          {monthHolidays.length > 0 && (
            <div className="card" style={{ padding: '16px 20px' }}>
              <h3 className="card-title" style={{ marginBottom: 10, fontSize: 15 }}>
                {MONTHS[activeMonth - 1]} Holidays ({monthHolidays.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {monthHolidays.map((h) => (
                  <div
                    key={h._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: '#f8fafc',
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setInspectedHoliday(h)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: 13,
                        color: 'var(--text-primary)',
                        fontWeight: 500
                      }}
                    >
                      <strong style={{ color: 'var(--danger)' }}>{formatCalendarDate(h.date)}</strong> — {h.description}
                    </button>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ background: '#fef2f2', color: 'var(--danger)', borderColor: '#fecaca', width: 28, height: 28, flexShrink: 0 }}
                      onClick={() => handleDeleteHoliday(h._id)}
                      disabled={deletingId === h._id}
                      title="Delete holiday"
                    >
                      <HiOutlineTrash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Holiday Inspection Modal */}
      {inspectedHoliday && (
        <Modal
          title="Company Holiday"
          onClose={() => setInspectedHoliday(null)}
          maxWidth={440}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Date</span>
              <span style={{ fontWeight: 700, color: 'var(--danger)' }}>{formatCalendarDate(inspectedHoliday.date)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Description</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{inspectedHoliday.description || 'Holiday'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setInspectedHoliday(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDeleteHoliday(inspectedHoliday._id)}
                disabled={deletingId === inspectedHoliday._id}
              >
                <HiOutlineTrash /> {deletingId === inspectedHoliday._id ? 'Removing...' : 'Remove Holiday'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
