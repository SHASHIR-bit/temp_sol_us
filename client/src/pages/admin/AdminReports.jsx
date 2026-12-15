import { useState, useEffect, useMemo } from 'react';
import { adminAPI, employeeAPI, resolveFileHref } from '../../services/api';
import { HiOutlineDownload } from 'react-icons/hi';
import * as XLSX from 'xlsx';
import {
  formatRangeLabel,
  getInclusiveDayCount,
  toIsoDateString
} from '../../utils/dateUtils';

export default function AdminReports() {
  const today = useMemo(() => new Date(), []);
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [report, setReport] = useState(null);
  const [filterMode, setFilterMode] = useState('month'); // 'month' | 'range'
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [fromDate, setFromDate] = useState(() => toIsoDateString(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [toDate, setToDate] = useState(() => toIsoDateString(new Date(today.getFullYear(), today.getMonth() + 1, 0)));

  useEffect(() => {
    employeeAPI.getAll().then(res => setEmployees(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedEmp) {
      setReport(null);
      return;
    }
    const params = filterMode === 'range'
      ? { employeeId: selectedEmp, fromDate, toDate }
      : { employeeId: selectedEmp, month, year };

    adminAPI.getReports(params)
      .then(res => setReport(res.data))
      .catch(console.error);
  }, [selectedEmp, filterMode, month, year, fromDate, toDate]);

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const setQuickRange = (preset) => {
    const now = new Date();
    setFilterMode('range');
    if (preset === '7d') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
      setFromDate(toIsoDateString(start));
      setToDate(toIsoDateString(now));
    } else if (preset === '30d') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
      setFromDate(toIsoDateString(start));
      setToDate(toIsoDateString(now));
    } else if (preset === 'month') {
      setFromDate(toIsoDateString(new Date(now.getFullYear(), now.getMonth(), 1)));
      setToDate(toIsoDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
    }
  };

  const getReportRows = () => {
    if (!report?.entries) return [];
    return report.entries.map((e) => {
      const span = getInclusiveDayCount(e.date, e.endDate || e.date);
      const isRange = span > 1;
      return {
        Period: formatRangeLabel(e.date, e.endDate || e.date, true),
        Type: isRange ? `Range (${span} days)` : 'Daily',
        'Working Hours': e.workingHours,
        File: e.reportTitle ? `${e.reportTitle} (${e.fileName || '-'})` : (e.fileName || '-')
      };
    });
  };

  const fileSuffix = filterMode === 'range' ? `${fromDate}_to_${toDate}` : `${month}_${year}`;

  const handleDownloadCSV = () => {
    const rows = getReportRows();
    if (!rows.length) return;
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = Object.keys(rows[0]).map(escapeCell).join(',');
    const csv = rows.map(r => Object.values(r).map(escapeCell).join(',')).join('\n');

    const csvData = `${headers}\n${csv}`;
    const b64 = btoa(unescape(encodeURIComponent(csvData)));
    const a = document.createElement('a');
    a.href = `data:text/csv;base64,${b64}`;
    a.download = `Report_${selectedEmp}_${fileSuffix}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadExcel = () => {
    const rows = getReportRows();
    if (!rows.length) return;

    const summaryRows = [
      ...rows,
      {},
      { Period: 'Total Hours', Type: '', 'Working Hours': report.totalHours, File: '' },
      { Period: 'Days Worked', Type: '', 'Working Hours': report.daysWorked, File: '' },
    ];

    const ws = XLSX.utils.json_to_sheet(summaryRows);
    ws['!cols'] = [{ wch: 24 }, { wch: 16 }, { wch: 16 }, { wch: 34 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');

    const b64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    const a = document.createElement('a');
    a.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${b64}`;
    a.download = `Report_${selectedEmp}_${fileSuffix}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {filterMode === 'range'
              ? `Employee Range Report`
              : `Employee ${months[month - 1]} Month Report`}
          </h1>
          <p className="page-subtitle">
            Inspect daily entries and multi-day range uploads by month or custom From/To dates
          </p>
        </div>
        {filterMode === 'range' && (
          <span className="period-badge">
            {formatRangeLabel(fromDate, toDate, true)} ({getInclusiveDayCount(fromDate, toDate)}d)
          </span>
        )}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div className="role-switcher" style={{ width: 290 }}>
            <button
              type="button"
              className={`role-switcher-btn ${filterMode === 'month' ? 'active' : ''}`}
              onClick={() => setFilterMode('month')}
            >
              Monthly View
            </button>
            <button
              type="button"
              className={`role-switcher-btn ${filterMode === 'range' ? 'active' : ''}`}
              onClick={() => setFilterMode('range')}
            >
              Custom Range
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="preset-pill-btn" onClick={() => setQuickRange('7d')} style={{ padding: '7px 12px' }}>Last 7 Days</button>
            <button type="button" className="preset-pill-btn" onClick={() => setQuickRange('30d')} style={{ padding: '7px 12px' }}>Last 30 Days</button>
            <button type="button" className="preset-pill-btn" onClick={() => setQuickRange('month')} style={{ padding: '7px 12px' }}>Current Month</button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="input-group" style={{ flex: 1, minWidth: 220, marginBottom: 0 }}>
            <label>Select Employee</label>
            <select value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)}>
              <option value="">-- Select Employee --</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp.employeeId}>
                  {emp.employeeId} - {emp.firstName || emp.email}
                </option>
              ))}
            </select>
          </div>

          {filterMode === 'month' ? (
            <>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Month</label>
                <select value={month} onChange={e => setMonth(parseInt(e.target.value, 10))} style={{ width: 150 }}>
                  {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Year</label>
                <select value={year} onChange={e => setYear(parseInt(e.target.value, 10))} style={{ width: 105 }}>
                  {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={e => {
                    const val = e.target.value;
                    setFromDate(val);
                    if (val && toDate && val > toDate) setToDate(val);
                  }}
                  style={{ width: 165 }}
                />
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>To Date</label>
                <input
                  type="date"
                  value={toDate}
                  min={fromDate}
                  onChange={e => setToDate(e.target.value)}
                  style={{ width: 165 }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {report && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="stats-grid" style={{ flex: 1, marginBottom: 0 }}>
              <div className="stat-card">
                <div className="stat-info">
                  <div className="stat-label">Employee</div>
                  <div className="stat-value" style={{ fontSize: 16 }}>
                    {report.employee?.firstName || report.employee?.employeeId}
                  </div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <div className="stat-label">Total Hours</div>
                  <div className="stat-value green">{report.totalHours}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <div className="stat-label">Days Worked</div>
                  <div className="stat-value">{report.daysWorked}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <div className="stat-label">Range Reports</div>
                  <div className="stat-value blue">{report.rangeReportsCount || 0}</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <button className="btn btn-primary btn-sm" onClick={handleDownloadCSV} disabled={!report.entries?.length}>
              <HiOutlineDownload /> Download CSV
            </button>
            <button className="btn btn-success btn-sm" onClick={handleDownloadExcel} disabled={!report.entries?.length}>
              <HiOutlineDownload /> Download Excel
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr><th>Coverage Period</th><th>Type</th><th>Working Hours</th><th>Report / File</th></tr>
              </thead>
              <tbody>
                {report.entries?.map(entry => {
                  const spanDays = getInclusiveDayCount(entry.date, entry.endDate || entry.date);
                  const isRange = spanDays > 1;
                  return (
                    <tr key={entry._id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {formatRangeLabel(entry.date, entry.endDate || entry.date, true)}
                      </td>
                      <td>
                        <span className={`badge-pill ${isRange ? 'range' : 'daily'}`}>
                          {isRange ? `Range (${spanDays}d)` : 'Daily'}
                        </span>
                      </td>
                      <td>
                        {isRange && !entry.workingHours ? (
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Report span</span>
                        ) : (
                          <span style={{ fontWeight: 600, color: 'var(--success)' }}>
                            {entry.workingHours} hrs
                          </span>
                        )}
                      </td>
                      <td>
                        {entry.fileName ? (
                          <div>
                            <a href={resolveFileHref(entry.fileUrl)} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
                              {entry.reportTitle || entry.fileName}
                            </a>
                            {entry.reportTitle && (
                              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{entry.fileName}</div>
                            )}
                          </div>
                        ) : '-'}
                      </td>
                    </tr>
                  );
                })}
                {(!report.entries || report.entries.length === 0) && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                      No entries for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!selectedEmp && (
        <div className="empty-state">
          <p>Select an employee to view their report</p>
        </div>
      )}
    </div>
  );
}
