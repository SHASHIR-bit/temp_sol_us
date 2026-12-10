import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { HiOutlineUsers, HiOutlineClock, HiOutlineTrendingUp, HiOutlineStar } from 'react-icons/hi';
import { Bar, Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, 
  PointElement, LineElement, Title, Tooltip, Legend 
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, 
  PointElement, LineElement, Title, Tooltip, Legend
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await adminAPI.getDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // Chart 1: Company Monthly Growth (Line Chart)
  const lineData = {
    labels: months,
    datasets: [{
      label: 'Company Total Hours Logged',
      data: stats?.currentYearTrend || Array(12).fill(0),
      borderColor: 'rgba(99, 102, 241, 1)',
      backgroundColor: 'rgba(99, 102, 241, 0.2)',
      borderWidth: 3,
      tension: 0.4,
      fill: true,
      pointBackgroundColor: 'rgba(99, 102, 241, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(99, 102, 241, 1)',
      pointRadius: 4,
      pointHoverRadius: 6
    }]
  };

  // Chart 2: Top 5 Employees Leaderboard (Horizontal Bar)
  const leaderboardData = stats?.top5Leaderboard || [];
  const barData = {
    labels: leaderboardData.map(emp => emp.name),
    datasets: [{
      label: 'Lifetime Hours',
      data: leaderboardData.map(emp => emp.hours),
      backgroundColor: [
        'rgba(16, 185, 129, 0.8)', // 1st Place (Green)
        'rgba(59, 130, 246, 0.7)', // 2nd Place (Blue)
        'rgba(99, 102, 241, 0.7)', // 3rd Place (Indigo)
        'rgba(139, 92, 246, 0.7)', // 4th Place (Violet)
        'rgba(245, 158, 11, 0.7)', // 5th Place (Amber)
      ],
      borderRadius: 4,
    }]
  };

  const chartOptions = { 
    responsive: true, 
    plugins: { legend: { display: false } }, 
    scales: { 
      x: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } }, 
      y: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } } 
    } 
  };
  
  const horizontalBarOptions = { 
    indexAxis: 'y',
    responsive: true, 
    plugins: { legend: { display: false } }, 
    scales: { 
      x: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } }, 
      y: { ticks: { color: '#6b7280' }, grid: { display: false } } 
    } 
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Company-wide lifetime analytics and performance leaderboard.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><HiOutlineUsers /></div>
          <div className="stat-info">
            <div className="stat-label">Total Employees</div>
            <div className="stat-value blue">{stats?.totalEmployees || 0}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon purple"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Company Lifetime Hours</div>
            <div className="stat-value purple">{stats?.companyLifetimeHours || 0} hrs</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon green"><HiOutlineStar /></div>
          <div className="stat-info">
            <div className="stat-label">Highest Contributor</div>
            <div className="stat-value green" style={{ fontSize: '18px' }}>
              {stats?.highestContributor || 'N/A'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {stats?.highestContributorHours || 0} hrs logged
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon amber"><HiOutlineTrendingUp /></div>
          <div className="stat-info">
            <div className="stat-label">Avg Hours Per Employee</div>
            <div className="stat-value amber">{stats?.averageHoursPerEmployee || 0} hrs</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Company Monthly Growth ({new Date().getFullYear()})</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Total company hours logged per month across all employees.
          </p>
          <Line data={lineData} options={chartOptions} />
        </div>
        <div className="chart-card">
          <h3 className="chart-title">Top 5 Employees Leaderboard</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Highest performing employees based on all-time logged hours.
          </p>
          {leaderboardData.length > 0 ? (
            <Bar data={barData} options={horizontalBarOptions} />
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
