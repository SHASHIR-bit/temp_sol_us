import { useState, useEffect } from 'react';
import { timesheetAPI } from '../../services/api';
import { HiOutlineClock, HiOutlineTrendingUp, HiOutlineStar } from 'react-icons/hi';
import { Bar, PolarArea } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, 
  ArcElement, RadialLinearScale, Title, Tooltip, Legend 
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, 
  ArcElement, RadialLinearScale, Title, Tooltip, Legend
);

export default function EmployeeDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await timesheetAPI.getMyStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  // Chart 1: Monthly Trend Bar Chart
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const barData = {
    labels: months,
    datasets: [{
      label: 'Hours Logged',
      data: stats?.currentYearTrend || Array(12).fill(0),
      backgroundColor: 'rgba(99, 102, 241, 0.7)',
      borderRadius: 4,
    }]
  };

  // Chart 2: Day of Week Polar Area
  const polarData = {
    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    datasets: [{
      label: 'Lifetime Hours',
      data: stats?.dayOfWeekData || Array(7).fill(0),
      backgroundColor: [
        'rgba(99, 102, 241, 0.6)', // Indigo
        'rgba(16, 185, 129, 0.6)', // Emerald
        'rgba(245, 158, 11, 0.6)', // Amber
        'rgba(236, 72, 153, 0.6)', // Pink
        'rgba(139, 92, 246, 0.6)', // Violet
        'rgba(59, 130, 246, 0.6)', // Blue
        'rgba(239, 68, 68, 0.6)'   // Red
      ],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };

  const chartOptions = { 
    responsive: true, 
    plugins: { legend: { display: false } }, 
    scales: { 
      x: { ticks: { color: '#6b7280' }, grid: { display: false } }, 
      y: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } } 
    } 
  };
  
  const polarOptions = { 
    responsive: true, 
    plugins: { legend: { position: 'right', labels: { color: '#4b5563', font: { family: 'Inter' } } } },
    scales: {
      r: {
        ticks: { display: false },
        grid: { color: '#e5e7eb' },
        angleLines: { color: '#e5e7eb' }
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome to Solvency Inc</h1>
        <p style={{ color: 'var(--text-muted)' }}>Here are your lifetime productivity insights.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><HiOutlineClock /></div>
          <div className="stat-info">
            <div className="stat-label">Total Lifetime Hours</div>
            <div className="stat-value">{stats?.totalWorkingHours || 0} hrs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><HiOutlineStar /></div>
          <div className="stat-info">
            <div className="stat-label">Top Performing Month</div>
            <div className="stat-value green">{stats?.topPerformingMonthHours || 0} hrs</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {stats?.topPerformingMonth || 'N/A'}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><HiOutlineTrendingUp /></div>
          <div className="stat-info">
            <div className="stat-label">Average Monthly Pace</div>
            <div className="stat-value blue">{stats?.averageMonthlyPace || 0} hrs/mo</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Across active months
            </div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Productivity by Day of Week (All-Time)</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Which days do you log the most hours?
          </p>
          <div style={{ maxWidth: '400px', margin: '0 auto' }}>
            <PolarArea data={polarData} options={polarOptions} />
          </div>
        </div>
        <div className="chart-card">
          <h3 className="chart-title">Monthly Growth Trend ({new Date().getFullYear()})</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Your total hours logged per month this year.
          </p>
          <Bar data={barData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}
