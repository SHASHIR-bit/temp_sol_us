import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { timesheetAPI, holidayAPI, resolveFileHref } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../../components/common/Modal';
import {
  HiOutlineClock, HiOutlineCalendar, HiOutlineUpload, HiOutlineDocumentText,
  HiOutlineTrash, HiOutlineDownload, HiOutlineX
} from 'react-icons/hi';
import {
  parseCalendarDateLocal,
  toIsoDateString,
  getInclusiveDayCount,
  formatRangeLabel,
  formatShortDate
} from '../../utils/dateUtils';

const localizer = momentLocalizer(moment);
const MAX_REPORT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function getDurationBadgeText(dayCount) {
  if (dayCount <= 1) return 'Daily';
  if (dayCount === 5) return 'Work Week · 5d';
  if (dayCount === 7) return 'Weekly · 7d';
  if (dayCount >= 28 && dayCount <= 31) return `Monthly · ${dayCount}d`;
  return `Range · ${dayCount}d`;
}

function AppleCalendarEvent({ event }) {
  if (event.resource === 'range-report') {
    const label = event.entry?.reportTitle || event.entry?.fileName || 'Range Report';
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, overflow: 'hidden' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <HiOutlineDocumentText size={13} style={{ flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
        </span>
        <span style={{ fontSize: 10.5, opacity: 0.9, flexShrink: 0, fontWeight: 700 }}>
          {event.dayCount}d
        </span>
      </div>
    );
  }

  if (event.resource === 'daily-entry') {
    const hasFile = Boolean(event.entry?.fileName);
    const hrs = Number(event.entry?.workingHours || 0);
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, overflow: 'hidden' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {hrs > 0 ? `${hrs} hrs` : (event.entry?.fileName || 'File')}
        </span>
        {hasFile && hrs > 0 && <HiOutlineDocumentText size={12} style={{ flexShrink: 0, opacity: 0.9 }} />}
      </div>
    );
  }

  return <span>{event.title}</span>;
}

export default function EmployeeTimesheet() {
  const todayIso = useMemo(() => toIsoDateString(new Date()), []);
  const [entries, setEntries] = useState([]);
  const [monthlyHours, setMonthlyHours] = useState(0);
  const [myMonthlyHours, setMyMonthlyHours] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [fromDate, setFromDate] = useState(todayIso);
  const [toDate, setToDate] = useState(todayIso);
  const [activePreset, setActivePreset] = useState('day');
  const [actionTab, setActionTab] = useState('upload');
  const [workingHours, setWorkingHours] = useState('');
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [reportTitle, setReportTitle] = useState('');
  const [loggedHoursOverride, setLoggedHoursOverride] = useState('');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [submittingHours, setSubmittingHours] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [allHolidays, setAllHolidays] = useState([]);
  const [inspectedEntry, setInspectedEntry] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const loadData = useCallback(async () => {
    try {
      const targetMonth = currentDate.getMonth() + 1;
      const targetYear = currentDate.getFullYear();
      const [entriesRes, hoursRes, holidaysRes] = await Promise.all([
        timesheetAPI.getMyEntries({ month: targetMonth, year: targetYear }),
        holidayAPI.getWorkingHours({ month: targetMonth, year: targetYear }),
        holidayAPI.getAll()
      ]);
      const fetchedEntries = entriesRes.data || [];
      setEntries(fetchedEntries);
      setMonthlyHours(hoursRes.data.totalHours || 0);
      // Sum only single-day hours occurring in the active calendar month
      const dailyMonthHours = fetchedEntries
        .filter((e) => {
          const d = parseCalendarDateLocal(e.date);
          return !e.endDate && d.getMonth() + 1 === targetMonth && d.getFullYear() === targetYear;
        })
        .reduce((sum, e) => sum + (Number(e.workingHours) || 0), 0);
      setMyMonthlyHours(dailyMonthHours);
      setAllHolidays(holidaysRes.data || []);
    } catch (err) {
      console.error(err);
    }
  }, [currentDate]);

  useEffect(() => { loadData(); }, [loadData]);

  const holidayIsoSet = useMemo(() => {
    return new Set(allHolidays.map((h) => toIsoDateString(h.date)));
  }, [allHolidays]);

  const selectedDayCount = useMemo(() => getInclusiveDayCount(fromDate, toDate), [fromDate, toDate]);
  const isMultiDay = selectedDayCount > 1;

  const eligibleWorkdayStats = useMemo(() => {
    if (!fromDate || !toDate || selectedDayCount <= 0) {
      return { eligible: 0, weekends: 0, holidays: 0 };
    }
    const start = parseCalendarDateLocal(fromDate);
    let eligible = 0;
    let weekends = 0;
    let holidays = 0;
    const cap = Math.min(selectedDayCount, 366);
    for (let i = 0; i < cap; i += 1) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDateString(cur);
      const dayOfWeek = cur.getDay();
      if (holidayIsoSet.has(iso)) {
        holidays += 1;
      } else if (skipWeekends && (dayOfWeek === 0 || dayOfWeek === 6)) {
        weekends += 1;
      } else {
        eligible += 1;
      }
    }
    return { eligible, weekends, holidays };
  }, [fromDate, toDate, selectedDayCount, holidayIsoSet, skipWeekends]);

  const applyPreset = (preset) => {
    const anchor = parseCalendarDateLocal(fromDate || currentDate);
    setActivePreset(preset);

    if (preset === 'day') {
      const iso = toIsoDateString(anchor);
      setFromDate(iso);
      setToDate(iso);
      return;
    }

    if (preset === 'workweek') {
      const dow = anchor.getDay();
      const diffToMon = dow === 0 ? -6 : 1 - dow;
      const mon = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + diffToMon);
      const fri = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 4);
      setFromDate(toIsoDateString(mon));
      setToDate(toIsoDateString(fri));
      setCurrentDate(mon);
      return;
    }

    if (preset === 'week') {
      const sun = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - anchor.getDay());
      const sat = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + 6);
      setFromDate(toIsoDateString(sun));
      setToDate(toIsoDateString(sat));
      setCurrentDate(sun);
      return;
    }

    if (preset === 'month') {
      const firstOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      setFromDate(toIsoDateString(firstOfMonth));
      setToDate(toIsoDateString(lastOfMonth));
    }
  };

  const handleManualFromChange = (val) => {
    if (!val) return;
    setFromDate(val);
    setActivePreset('custom');
    if (!toDate || val > toDate) {
      setToDate(val);
    }
    setCurrentDate(parseCalendarDateLocal(val));
  };

  const handleManualToChange = (val) => {
    if (!val) return;
    setToDate(val);
    setActivePreset(val === fromDate ? 'day' : 'custom');
    if (fromDate && val < fromDate) {
      setFromDate(val);
    }
  };

  const handleSelectSlot = ({ slots, start, end }) => {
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

    const startIso = toIsoDateString(rangeStart);
    const endIso = toIsoDateString(rangeEnd);
    setFromDate(startIso);
    setToDate(endIso);
    setActivePreset(startIso === endIso ? 'day' : 'custom');
  };

  const handleSubmitHours = async (e) => {
    e.preventDefault();
    const numericHours = parseFloat(workingHours);
    if (workingHours === '' || Number.isNaN(numericHours) || numericHours < 0 || numericHours > 24) {
      toast.error('Enter valid working hours between 0 and 24');
      return;
    }
    setSubmittingHours(true);
    try {
      const res = await timesheetAPI.submit({
        date: fromDate,
        endDate: isMultiDay ? toDate : undefined,
        workingHours: numericHours,
        skipWeekends
      });
      if (isMultiDay) {
        toast.success(res.data?.message || `Logged ${numericHours} hrs/day across selected range`);
      } else {
        toast.success('Timesheet hours saved!');
      }
      setWorkingHours('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit hours');
    } finally {
      setSubmittingHours(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (selected.size > MAX_REPORT_FILE_BYTES) {
      toast.error('File size must be 10 MB or less');
      e.target.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const clearSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file) { toast.error('Select a report file first'); return; }
    if (file.size > MAX_REPORT_FILE_BYTES) {
      toast.error('File size must be 10 MB or less');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('date', fromDate);
    if (isMultiDay) {
      formData.append('endDate', toDate);
    }
    if (reportTitle.trim()) {
      formData.append('reportTitle', reportTitle.trim());
    }
    if (loggedHoursOverride.trim() !== '') {
      const parsedOverride = parseFloat(loggedHoursOverride);
      if (Number.isNaN(parsedOverride) || parsedOverride < 0 || parsedOverride > 744) {
        toast.error('Enter valid report hours between 0 and 744');
        return;
      }
      formData.append('loggedHours', String(parsedOverride));
    } else if (selectedRangeHoursStats.totalHours > 0) {
      formData.append('loggedHours', String(selectedRangeHoursStats.totalHours));
    }

    setUploading(true);
    try {
      const res = await timesheetAPI.upload(formData);
      const periodNote = isMultiDay ? ` for ${formatRangeLabel(fromDate, toDate)}` : '';
      if (res.data?.emailSent && res.data?.savedToStorage === false) {
        toast.success(`Report emailed${periodNote} to timesheets@solvency.us!`);
      } else if (res.data?.emailSent) {
        toast.success(`Report uploaded${periodNote} & emailed to timesheets@solvency.us!`);
      } else {
        toast.success(`Report uploaded${periodNote}!`);
      }
      clearSelectedFile();
      setReportTitle('');
      setLoggedHoursOverride('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    setDeletingId(entryId);
    try {
      await timesheetAPI.delete(entryId);
      toast.success('Removed entry from calendar');
      setInspectedEntry(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete entry');
    } finally {
      setDeletingId('');
    }
  };

  const calendarEvents = useMemo(() => {
    const entryEvents = entries.map((e) => {
      const startLocal = parseCalendarDateLocal(e.date);
      const endLocal = e.endDate ? parseCalendarDateLocal(e.endDate) : null;
      const isRange = Boolean(endLocal && toIsoDateString(endLocal) > toIsoDateString(startLocal));

      if (isRange) {
        const spanDays = getInclusiveDayCount(startLocal, endLocal);
        return {
          title: e.reportTitle || e.fileName || 'Range Report',
          start: startLocal,
          // 23:59:59 ensures react-big-calendar spans inclusively through endLocal without spilling into next day
          end: new Date(endLocal.getFullYear(), endLocal.getMonth(), endLocal.getDate(), 23, 59, 59),
          allDay: true,
          resource: 'range-report',
          dayCount: spanDays,
          entry: e
        };
      }

      return {
        title: `${e.workingHours || 0} hrs`,
        start: startLocal,
        end: startLocal,
        allDay: true,
        resource: 'daily-entry',
        entry: e
      };
    });

    const holidayEvents = allHolidays.map((h) => {
      const hd = parseCalendarDateLocal(h.date);
      return {
        title: `🏖 ${h.description}`,
        start: hd,
        end: hd,
        allDay: true,
        resource: 'holiday'
      };
    });

    return [...entryEvents, ...holidayEvents];
  }, [entries, allHolidays]);

  const eventStyleGetter = (event) => {
    if (event.resource === 'holiday') {
      return {
        style: {
          backgroundColor: '#ef4444',
          color: '#ffffff',
          boxShadow: '0 1px 3px rgba(239, 68, 68, 0.25)'
        }
      };
    }
    if (event.resource === 'range-report') {
      return {
        style: {
          background: 'linear-gradient(90deg, #4f46e5 0%, #2563eb 100%)',
          color: '#ffffff',
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.28)'
        }
      };
    }
    return {
      style: {
        backgroundColor: '#0ea5e9',
        color: '#ffffff',
        boxShadow: '0 1px 3px rgba(14, 165, 233, 0.22)'
      }
    };
  };

  const dayPropGetter = (date) => {
    const iso = toIsoDateString(date);
    if (!fromDate || !toDate) return {};
    if (iso === fromDate || iso === toDate) {
      return { className: 'rbc-range-edge' };
    }
    if (iso > fromDate && iso < toDate) {
      return { className: 'rbc-range-selected' };
    }
    return {};
  };

  const uploadedReports = useMemo(() => {
    return entries.filter((e) => Boolean(e.fileName) || Boolean(e.endDate));
  }, [entries]);

  const rangeReportsCount = useMemo(() => {
    return entries.filter((e) => Boolean(e.endDate) && toIsoDateString(e.endDate) > toIsoDateString(e.date)).length;
  }, [entries]);

  const selectedRangeHoursStats = useMemo(() => {
    if (!fromDate || !toDate) return { totalHours: 0, loggedDays: 0 };
    const rangeEntries = entries.filter((e) => {
      if (e.endDate) return false;
      const iso = toIsoDateString(e.date);
      return iso >= fromDate && iso <= toDate;
    });
    const totalHours = Number(
      rangeEntries.reduce((sum, e) => sum + (Number(e.workingHours) || 0), 0).toFixed(2)
    );
    const loggedDays = rangeEntries.filter((e) => (Number(e.workingHours) || 0) > 0).length;
    return { totalHours, loggedDays };
  }, [entries, fromDate, toDate]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">TimeSheet &amp; Reports</h1>
          <p className="page-subtitle">
            Log daily hours or drag-select any week, month, or custom duration to upload spanning reports
          </p>
        </div>
        <span className="period-badge">
          <HiOutlineCalendar size={15} />
          {formatRangeLabel(fromDate, toDate, true)} ({selectedDayCount} {selectedDayCount === 1 ? 'day' : 'days'})
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Monthly Target Hours</div>
            <div className="stat-value green">{monthlyHours} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Your Monthly Hours</div>
            <div className="stat-value blue">{myMonthlyHours} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><HiOutlineDocumentText /></div>
          <div className="stat-info">
            <div className="stat-label">Uploaded Reports</div>
            <div className="stat-value" style={{ fontSize: 18 }}>
              {uploadedReports.length} {rangeReportsCount > 0 ? `(${rangeReportsCount} range)` : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="timesheet-workspace">
        {/* Left: Apple-Style Calendar */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="timesheet-hint-bar">
            <span>
              <strong>Tip:</strong> Click a single day or <strong>click &amp; drag</strong> across days to span a week, month, or custom range. Click any bar to inspect or download.
            </span>
            <div className="calendar-legend">
              <span className="calendar-legend-item"><i className="legend-dot" style={{ background: '#4f46e5' }} />Range Report</span>
              <span className="calendar-legend-item"><i className="legend-dot" style={{ background: '#0ea5e9' }} />Daily Hours</span>
              <span className="calendar-legend-item"><i className="legend-dot" style={{ background: '#ef4444' }} />Holiday</span>
            </div>
          </div>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 472 }}
            date={currentDate}
            onNavigate={(newDate) => setCurrentDate(newDate)}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={(event) => {
              if (event.entry) setInspectedEntry(event.entry);
            }}
            components={{ event: AppleCalendarEvent }}
            selectable
            popup
            longPressThreshold={120}
            eventPropGetter={eventStyleGetter}
            dayPropGetter={dayPropGetter}
            views={['month']}
          />
        </div>

        {/* Right: Dynamic Selection + Unified Action Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <h3 className="card-title">Selected Period</h3>
              <span className={`badge-pill ${isMultiDay ? 'range' : 'daily'}`}>
                {getDurationBadgeText(selectedDayCount)}
              </span>
            </div>

            <div className="preset-pills" role="group" aria-label="Quick duration presets" style={{ marginBottom: 10 }}>
              <button
                type="button"
                className={`preset-pill-btn ${activePreset === 'day' ? 'active' : ''}`}
                onClick={() => applyPreset('day')}
              >
                Day
              </button>
              <button
                type="button"
                className={`preset-pill-btn ${activePreset === 'workweek' ? 'active' : ''}`}
                onClick={() => applyPreset('workweek')}
              >
                Mon–Fri
              </button>
              <button
                type="button"
                className={`preset-pill-btn ${activePreset === 'week' ? 'active' : ''}`}
                onClick={() => applyPreset('week')}
              >
                Full Week
              </button>
              <button
                type="button"
                className={`preset-pill-btn ${activePreset === 'month' ? 'active' : ''}`}
                onClick={() => applyPreset('month')}
              >
                Full Month
              </button>
            </div>

            <div className="date-range-grid">
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: 12.5, marginBottom: 5 }}>From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => handleManualFromChange(e.target.value)}
                  style={{ padding: '8px 10px' }}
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
                />
              </div>
            </div>

            <div className="period-summary-pill">
              <span>{formatRangeLabel(fromDate, toDate, true)}</span>
              <span>
                {eligibleWorkdayStats.eligible} {eligibleWorkdayStats.eligible === 1 ? 'workday' : 'workdays'}
              </span>
            </div>
          </div>

          <div className="card" style={{ padding: '18px 20px' }}>
            <div className="role-switcher" role="tablist" aria-label="Choose reporting action" style={{ marginBottom: 16 }}>
              <button
                type="button"
                role="tab"
                aria-selected={actionTab === 'upload'}
                className={`role-switcher-btn ${actionTab === 'upload' ? 'active' : ''}`}
                onClick={() => setActionTab('upload')}
              >
                Upload Report {isMultiDay ? '(Range)' : '(Day)'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={actionTab === 'hours'}
                className={`role-switcher-btn ${actionTab === 'hours' ? 'active' : ''}`}
                onClick={() => setActionTab('hours')}
              >
                Log Hours {isMultiDay ? `(${eligibleWorkdayStats.eligible}d)` : '(Day)'}
              </button>
            </div>

            {actionTab === 'upload' ? (
              <div>
                <div className="input-group" style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12.5, marginBottom: 5 }}>Report Label (optional)</label>
                  <input
                    type="text"
                    placeholder={isMultiDay ? 'e.g. Weekly Status / Monthly Timesheet' : 'e.g. Daily Summary Report'}
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    maxLength={120}
                    style={{ padding: '9px 12px' }}
                  />
                </div>

                <div
                  style={{
                    marginBottom: 12,
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: selectedRangeHoursStats.totalHours > 0 ? '#ecfdf5' : '#f8fafc',
                    border: `1px solid ${selectedRangeHoursStats.totalHours > 0 ? '#a7f3d0' : '#e2e8f0'}`,
                    fontSize: 12.5,
                    color: selectedRangeHoursStats.totalHours > 0 ? '#065f46' : '#475569'
                  }}
                >
                  {selectedRangeHoursStats.totalHours > 0 ? (
                    <>
                      <strong>{selectedRangeHoursStats.totalHours} hrs</strong> logged across{' '}
                      {selectedRangeHoursStats.loggedDays} {selectedRangeHoursStats.loggedDays === 1 ? 'day' : 'days'} — automatically included in email notification.
                    </>
                  ) : (
                    <>
                      <span>0 hrs logged in this month view for selected dates. Enter total hours below if not already logged on calendar:</span>
                      <input
                        type="number"
                        placeholder={isMultiDay ? 'Total hrs for range (optional)' : 'Hours for day (optional)'}
                        value={loggedHoursOverride}
                        onChange={(e) => setLoggedHoursOverride(e.target.value)}
                        min="0"
                        max={isMultiDay ? '744' : '24'}
                        step="0.5"
                        style={{ marginTop: 8, width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff' }}
                      />
                    </>
                  )}
                </div>

                <div className="input-group" style={{ marginBottom: 14 }}>
                  <label className="file-drop-label" style={{ padding: '14px 12px' }}>
                    <HiOutlineUpload size={20} />
                    <span>{file ? 'Replace selected file' : 'Choose PDF, Excel, Word, or image (max 10 MB)'}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                  {file && (
                    <div className="selected-file-chip">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file.name}
                      </span>
                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                        aria-label="Clear file"
                      >
                        <HiOutlineX size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  <HiOutlineUpload />
                  {uploading
                    ? 'Uploading...'
                    : `Upload Report (${formatRangeLabel(fromDate, toDate)})`}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitHours}>
                <div className="input-group" style={{ marginBottom: isMultiDay ? 10 : 14 }}>
                  <label style={{ fontSize: 12.5, marginBottom: 5 }}>
                    {isMultiDay ? 'Working Hours per Day' : `Working Hours (${formatShortDate(fromDate)})`}
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 8"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    min="0"
                    max="24"
                    step="0.5"
                    style={{ padding: '9px 12px' }}
                  />
                  {isMultiDay && workingHours !== '' && !Number.isNaN(parseFloat(workingHours)) && (
                    <p style={{ fontSize: 12, color: 'var(--primary-dark)', fontWeight: 600, marginTop: 6 }}>
                      {eligibleWorkdayStats.eligible} workday(s) × {parseFloat(workingHours)} hrs = {(eligibleWorkdayStats.eligible * parseFloat(workingHours)).toFixed(1)} total hrs
                    </p>
                  )}
                </div>

                {isMultiDay && (
                  <label className="checkbox-inline" style={{ marginBottom: 14 }}>
                    <input
                      type="checkbox"
                      checked={skipWeekends}
                      onChange={(e) => setSkipWeekends(e.target.checked)}
                    />
                    <span>Skip weekends (Sat &amp; Sun) &amp; holidays automatically</span>
                  </label>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  disabled={submittingHours}
                >
                  {submittingHours
                    ? 'Saving...'
                    : (isMultiDay ? `Log Hours (${eligibleWorkdayStats.eligible} Days)` : 'Submit Day Hours')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Uploaded Reports & Range Coverage Table */}
      <div className="table-container" style={{ marginTop: 22 }}>
        <div className="table-toolbar">
          <div>
            <h3 className="card-title">Reports &amp; Uploads in View</h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Single-day and multi-day spanning reports overlapping {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Coverage Period</th>
              <th>Report / File</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {uploadedReports.map((entry) => {
              const startIso = toIsoDateString(entry.date);
              const endIso = entry.endDate ? toIsoDateString(entry.endDate) : startIso;
              const spanDays = getInclusiveDayCount(startIso, endIso);
              const isSpan = spanDays > 1;
              return (
                <tr key={entry._id}>
                  <td>
                    <span className={`badge-pill ${isSpan ? 'range' : 'daily'}`}>
                      {getDurationBadgeText(spanDays)}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {formatRangeLabel(startIso, endIso, true)}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {entry.reportTitle || entry.fileName || 'Timesheet File'}
                    </div>
                    {entry.reportTitle && entry.fileName && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{entry.fileName}</div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {entry.fileUrl && (
                        <a
                          href={resolveFileHref(entry.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          <HiOutlineDownload size={15} /> Open
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteEntry(entry._id)}
                        disabled={deletingId === entry._id}
                      >
                        <HiOutlineTrash size={15} /> {deletingId === entry._id ? 'Removing...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {uploadedReports.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                  No report files uploaded overlapping this month yet. Drag-select days on the calendar or pick From/To dates to upload one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Entry / Range Report Details Modal */}
      <Modal
        isOpen={Boolean(inspectedEntry)}
        onClose={() => setInspectedEntry(null)}
        title={inspectedEntry?.endDate ? 'Range Report Details' : 'Timesheet Entry Details'}
        maxWidth={480}
      >
        {inspectedEntry && (
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Coverage Period</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {formatRangeLabel(inspectedEntry.date, inspectedEntry.endDate || inspectedEntry.date, true)}
                  {' '}({getInclusiveDayCount(inspectedEntry.date, inspectedEntry.endDate || inspectedEntry.date)}d)
                </span>
              </div>
              {inspectedEntry.reportTitle && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Label</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{inspectedEntry.reportTitle}</span>
                </div>
              )}
              {!inspectedEntry.endDate && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Logged Hours</span>
                  <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{inspectedEntry.workingHours} hrs</span>
                </div>
              )}
              {inspectedEntry.fileName && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Attached File</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {inspectedEntry.fileName}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDeleteEntry(inspectedEntry._id)}
                disabled={deletingId === inspectedEntry._id}
              >
                <HiOutlineTrash /> {deletingId === inspectedEntry._id ? 'Deleting...' : 'Delete'}
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                {inspectedEntry.fileUrl && (
                  <a
                    href={resolveFileHref(inspectedEntry.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    style={{ textDecoration: 'none' }}
                  >
                    <HiOutlineDownload /> Open File
                  </a>
                )}
                <button type="button" className="btn btn-secondary" onClick={() => setInspectedEntry(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
