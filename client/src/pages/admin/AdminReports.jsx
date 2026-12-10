import { useState, useEffect } from 'react';
import { adminAPI, employeeAPI } from '../../services/api';
import { HiOutlineDownload } from 'react-icons/hi';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { formatCalendarDate } from '../../utils/dateUtils';

const API_ORIGIN = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000/api')).replace(/\/api\/?$/, '');
const resolveFileHref = (url) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function AdminReports() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [report, setReport] = useState(null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    employeeAPI.getAll().then(res => setEmployees(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedEmp) {
      adminAPI.getReports({ employeeId: selectedEmp, month, year })
        .then(res => setReport(res.data))
        .catch(console.error);
    }
  }, [selectedEmp, month, year]);

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const getReportRows = () => {
    if (!report?.entries) return [];
    return report.entries.map(e => ({
      Date: formatCalendarDate(e.date),
      'Working Hours': e.workingHours,
      File: e.fileName || '-'
    }));
  };

  const handleDownloadCSV = () => {
    const rows = getReportRows();
    if (!rows.length) return;
    const headers = Object.keys(rows[0]).join(',');
    const csv = rows.map(r => Object.values(r).join(',')).join('\n');
    
    // Use Base64 Data URI to force browser download without Blob UUID issues
    const csvData = headers + '\n' + csv;
    const b64 = btoa(unescape(encodeURIComponent(csvData)));
    const a = document.createElement('a');
    a.href = 'data:text/csv;base64,' + b64;
    a.download = `Report_${selectedEmp}_${month}_${year}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadExcel = () => {
    const rows = getReportRows();
    if (!rows.length) return;

    // Add summary row
    const summaryRows = [
      ...rows,
      {},
      { Date: 'Total Hours', 'Working Hours': report.totalHours, File: '' },
      { Date: 'Days Worked', 'Working Hours': report.daysWorked, File: '' },
    ];

    const ws = XLSX.utils.json_to_sheet(summaryRows);

    // Set column widths
    ws['!cols'] = [{ wch: 16 }, { wch: 16 }, { wch: 30 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Report`);
    
    // Use Base64 Data URI from XLSX
    const b64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    const a = document.createElement('a');
    a.href = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + b64;
    a.download = `Report_${selectedEmp}_${month}_${year}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: 24 }}>
        Employee {months[month - 1]} Month Report
      </h1>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="input-group" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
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
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Month</label>
            <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ width: 140 }}>
              {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Year</label>
            <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: 100 }}>
              {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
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
            </div>
          </div>

          {/* Download buttons */}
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
                <tr><th>Date</th><th>Working Hours</th><th>File</th></tr>
              </thead>
              <tbody>
                {report.entries?.map(entry => (
                  <tr key={entry._id}>
                    <td>{formatCalendarDate(entry.date)}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--success)' }}>
                        {entry.workingHours} hrs
                      </span>
                    </td>
                    <td>
                      {entry.fileName
                        ? <a href={resolveFileHref(entry.fileUrl)} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-light)' }}>{entry.fileName}</a>
                        : '-'}
                    </td>
                  </tr>
                ))}
                {(!report.entries || report.entries.length === 0) && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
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
