import { useState, useEffect } from 'react';
import { holidayAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { HiOutlineTrash } from 'react-icons/hi';
import { parseCalendarDateLocal, formatCalendarDate } from '../../utils/dateUtils';

export default function AdminHolidays() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [holidays, setHolidays] = useState([]);
  const [workingHours, setWorkingHours] = useState(null);
  const [overrideVal, setOverrideVal] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const loadData = async () => {
    try {
      const [hRes, wRes] = await Promise.all([
        holidayAPI.getAll({ month, year }),
        holidayAPI.getWorkingHours({ month, year })
      ]);
      setHolidays(hRes.data);
      setWorkingHours(wRes.data);
      setOverrideVal(wRes.data.totalHours || '');
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadData(); }, [month, year]);

  const handleAddHoliday = async () => {
    if (!newDate) { toast.error('Select a date'); return; }
    try {
      await holidayAPI.create({ date: newDate, description: newDesc || 'Holiday' });
      toast.success('Holiday added!');
      setNewDate(''); setNewDesc('');
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDeleteHoliday = async (id) => {
    try {
      await holidayAPI.delete(id);
      toast.success('Holiday removed');
      loadData();
    } catch (err) { toast.error('Failed to delete'); }
  };

  const handleOverride = async () => {
    if (!overrideVal) { toast.error('Enter hours'); return; }
    try {
      await holidayAPI.overrideHours({ month, year, totalHours: parseInt(overrideVal) });
      toast.success('Working hours updated!');
      loadData();
    } catch (err) { toast.error('Failed'); }
  };

  // Build calendar grid
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1).getDay();
  const calDays = [];
  for (let i = 0; i < firstDay; i++) calDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calDays.push(d);

  const holidayDates = holidays.map(h => parseCalendarDateLocal(h.date).getDate());
  const today = new Date();
  const isToday = (d) => d === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Holidays</h1>
          <p className="page-subtitle">Configure company holidays and monthly working-hour targets.</p>
        </div>
      </div>

      <div className="split-grid-2">
        {/* Calendar */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 16 }}>Holiday Calendar</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); }}>‹ Prev</button>
            <span style={{ fontWeight: 600, fontSize: 16 }}>{months[month - 1]} {year}</span>
            <button className="btn btn-secondary btn-sm" onClick={() => { if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1); }}>Next ›</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} style={{ padding: '8px 0', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{d}</div>
            ))}
            {calDays.map((d, i) => (
              <div key={i} style={{
                padding: '10px 0', fontSize: 14, borderRadius: 'var(--radius-sm)',
                background: d && isToday(d) ? 'rgba(37,99,235,0.12)' : d && holidayDates.includes(d) ? 'rgba(220,38,38,0.1)' : 'transparent',
                color: d && holidayDates.includes(d) ? 'var(--danger)' : d && (new Date(year, month - 1, d).getDay() === 0 || new Date(year, month - 1, d).getDay() === 6) ? 'var(--warning)' : 'var(--text-secondary)',
                fontWeight: d && isToday(d) ? 700 : 400,
                cursor: d ? 'default' : 'auto'
              }}>
                {d || ''}
              </div>
            ))}
          </div>
          {/* Holiday List */}
          {holidays.length > 0 && (
            <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-muted)' }}>Marked Holidays</div>
              {holidays.map(h => (
                <div key={h._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: 13 }}>{formatCalendarDate(h.date)} — {h.description}</span>
                  <button className="btn-icon" style={{ background: '#fef2f2', color: 'var(--danger)', borderColor: '#fecaca', width: 28, height: 28 }} onClick={() => handleDeleteHoliday(h._id)}><HiOutlineTrash size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right side */}
        <div>
          {/* Monthly Working Hours */}
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 className="card-title" style={{ marginBottom: 16 }}>Monthly Working Hours</h3>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ width: 140 }}>
                {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <input type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: 100 }} />
            </div>
            <p style={{ fontSize: 15, marginBottom: 12 }}>Total Working Hours for {months[month - 1]} {year}: <strong style={{ color: 'var(--primary-light)' }}>{workingHours?.totalHours || 0} hours</strong></p>
            <div style={{ display: 'flex', gap: 12 }}>
              <input type="number" placeholder="Override hours" value={overrideVal} onChange={e => setOverrideVal(e.target.value)} style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={handleOverride}>Override</button>
            </div>
          </div>

          {/* Add Holiday */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>Add Holiday</h3>
            <div className="input-group">
              <label>Date</label>
              <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} />
            </div>
            <div className="input-group">
              <label>Description</label>
              <input placeholder="e.g. Independence Day" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleAddHoliday}>Add Holiday</button>
          </div>
        </div>
      </div>
    </div>
  );
}
