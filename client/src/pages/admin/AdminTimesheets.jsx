import { useState, useEffect } from 'react';
import { timesheetAPI } from '../../services/api';
import { HiOutlineSearch } from 'react-icons/hi';

export default function AdminTimesheets() {
  const [overview, setOverview] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    timesheetAPI.getOverview({ month, year, search })
      .then(res => setOverview(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [month, year, search]);

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: 24 }}>Timesheet</h1>
      <div className="table-container">
        <div className="table-toolbar">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ width: 140 }}>
              {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: 100 }}>
              {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="search-input">
            <HiOutlineSearch className="search-icon" />
            <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee ID</th><th>First Name</th><th>Designation</th><th>Total Hours</th><th>Current Month Hours</th>
            </tr>
          </thead>
          <tbody>
            {overview.map(emp => (
              <tr key={emp.employeeId}>
                <td style={{ color: 'var(--primary-light)', fontWeight: 500 }}>{emp.employeeId}</td>
                <td>{emp.firstName}</td>
                <td>{emp.designation}</td>
                <td><span style={{ fontWeight: 600 }}>{emp.totalHours}</span></td>
                <td><span style={{ fontWeight: 600, color: emp.currentMonthHours > 0 ? 'var(--success)' : 'var(--text-muted)' }}>{emp.currentMonthHours}</span></td>
              </tr>
            ))}
            {overview.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No data</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
