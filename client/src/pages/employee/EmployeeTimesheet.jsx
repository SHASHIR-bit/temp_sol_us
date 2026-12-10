import { useState, useEffect, useCallback, useRef } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { timesheetAPI, holidayAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { HiOutlineClock, HiOutlineCalendar, HiOutlineUpload } from 'react-icons/hi';
import { parseCalendarDateLocal } from '../../utils/dateUtils';

const localizer = momentLocalizer(moment);

const MAX_REPORT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export default function EmployeeTimesheet() {
  const [entries, setEntries] = useState([]);
  const [monthlyHours, setMonthlyHours] = useState(0);
  const [myMonthlyHours, setMyMonthlyHours] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [workingHours, setWorkingHours] = useState('');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [holidays, setHolidays] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const targetMonth = currentDate.getMonth() + 1;
      const targetYear = currentDate.getFullYear();
      const [entriesRes, hoursRes, holidaysRes] = await Promise.all([
        timesheetAPI.getMyEntries({ month: targetMonth, year: targetYear }),
        holidayAPI.getWorkingHours({ month: targetMonth, year: targetYear }),
        holidayAPI.getAll({ month: targetMonth, year: targetYear })
      ]);
      setEntries(entriesRes.data);
      setMonthlyHours(hoursRes.data.totalHours || 0);
      setMyMonthlyHours(entriesRes.data.reduce((sum, e) => sum + e.workingHours, 0));
      setHolidays(holidaysRes.data);
    } catch (err) {
      console.error(err);
    }
  }, [currentDate]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!workingHours || isNaN(workingHours)) { toast.error('Enter valid hours'); return; }
    setLoading(true);
    try {
      const localDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
      await timesheetAPI.submit({ date: localDate, workingHours: parseFloat(workingHours) });
      toast.success('Timesheet submitted!');
      setWorkingHours('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setLoading(false);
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

  const handleUpload = async () => {
    if (!file) { toast.error('Select a file first'); return; }
    if (file.size > MAX_REPORT_FILE_BYTES) {
      toast.error('File size must be 10 MB or less');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    const localDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    formData.append('date', localDate);
    try {
      const res = await timesheetAPI.upload(formData);
      if (res.data?.emailSent && res.data?.savedToStorage === false) {
        toast.success('Report emailed to timesheets@solvency.us!');
      } else if (res.data?.emailSent) {
        toast.success('File emailed to timesheets@solvency.us & saved to portal!');
      } else {
        toast.success('File uploaded!');
      }
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const calendarEvents = [
    ...entries.map(e => ({
      title: `${e.workingHours} hrs`,
      start: parseCalendarDateLocal(e.date),
      end: parseCalendarDateLocal(e.date),
      allDay: true,
      resource: 'entry'
    })),
    ...holidays.map(h => ({
      title: `🏖 ${h.description}`,
      start: parseCalendarDateLocal(h.date),
      end: parseCalendarDateLocal(h.date),
      allDay: true,
      resource: 'holiday'
    }))
  ];

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: event.resource === 'holiday' ? 'var(--danger)' : 'var(--primary)',
      borderRadius: 'var(--radius-sm)', border: 'none', fontSize: '12px', fontWeight: 500,
      padding: '4px 8px', color: '#fff'
    }
  });

  const dayPropGetter = (date) => {
    const isSelected =
      date.getFullYear() === selectedDate.getFullYear() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getDate() === selectedDate.getDate();
    if (isSelected) {
      return {
        style: {
          backgroundColor: 'rgba(59, 130, 246, 0.15)',
          borderRadius: '4px',
          outline: '2px solid #3B82F6',
          outlineOffset: '-2px',
        }
      };
    }
    return {};
  };

  const stats = entries.length > 0 ? {
    start: entries.reduce((min, e) => { const d = parseCalendarDateLocal(e.date); return d < min ? d : min; }, parseCalendarDateLocal(entries[0].date)),
    end: entries.reduce((max, e) => { const d = parseCalendarDateLocal(e.date); return d > max ? d : max; }, parseCalendarDateLocal(entries[0].date))
  } : null;

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: 24 }}>TimeSheet</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Monthly Working Hours</div>
            <div className="stat-value green">{monthlyHours} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Your Monthly Hours</div>
            <div className="stat-value green">{myMonthlyHours} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><HiOutlineCalendar /></div>
          <div className="stat-info">
            <div className="stat-label">Date Range</div>
            <div className="stat-value" style={{ fontSize: 14 }}>
              {stats ? `${stats.start.toLocaleDateString()} - ${stats.end.toLocaleDateString()}` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 560 }}
            date={currentDate}
            onNavigate={(newDate) => setCurrentDate(newDate)}
            onSelectSlot={({ start }) => {
              // Fix: create date from local parts to avoid UTC timezone rollback
              const local = new Date(start.getFullYear(), start.getMonth(), start.getDate());
              setSelectedDate(local);
            }}
            selectable
            eventPropGetter={eventStyleGetter}
            dayPropGetter={dayPropGetter}
            views={['month']}
          />
        </div>

        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 className="card-title" style={{ marginBottom: 16 }}>Mark Timesheet</h3>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Selected Date</label>
                <input
                  type="date"
                  value={`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`}
                  readOnly
                  style={{ background: '#F0F7FF', borderColor: '#3B82F6', color: '#1D4ED8', fontWeight: 600, cursor: 'default' }}
                />
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  📅 Click a date on the calendar to select it
                </p>
              </div>
              <div className="input-group">
                <label>Working Hours</label>
                <input type="number" placeholder="Enter working hours" value={workingHours} onChange={e => setWorkingHours(e.target.value)} min="0" max="24" step="0.5" />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Timesheet'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>File Upload</h3>
            <div className="input-group">
              <input ref={fileInputRef} type="file" onChange={handleFileChange} style={{ fontSize: 13 }} />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Maximum file size: 10 MB
              </p>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleUpload}>
              <HiOutlineUpload /> Upload File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
