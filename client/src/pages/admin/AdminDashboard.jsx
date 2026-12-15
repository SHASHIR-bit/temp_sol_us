import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { HiOutlineUsers, HiOutlineClock, HiOutlineTrendingUp, HiOutlineStar, HiOutlineCalendar } from 'react-icons/hi';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

  const yearTrend = stats?.currentYearTrend || Array(12).fill(0);
  const ytdHours = yearTrend.reduce((sum, v) => sum + (Number(v) || 0), 0);
  const peakIdx = yearTrend.reduce((best, val, idx, arr) => (val > arr[best] ? idx : best), 0);
  const peakMonthLabel = yearTrend[peakIdx] > 0 ? `${MONTHS[peakIdx]} (${yearTrend[peakIdx]} hrs)` : 'No hours yet';

  // Chart 1: Company Monthly Growth (Smooth Gradient Area Chart)
  const lineData = {
    labels: MONTHS,
    datasets: [{
      label: 'Company Total Hours Logged',
      data: yearTrend,
      borderColor: '#2563eb',
      backgroundColor: (context) => {
        const { chart } = context;
        const { ctx, chartArea } = chart;
        if (!chartArea) return 'rgba(37, 99, 235, 0.12)';
        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0.0)');
        return gradient;
      },
      borderWidth: 2.5,
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: '#2563eb',
      pointBorderWidth: 2.5,
      pointHoverBackgroundColor: '#2563eb',
      pointHoverBorderColor: '#ffffff',
      pointHoverBorderWidth: 2,
      pointRadius: 3.5,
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
        'rgba(37, 99, 235, 0.88)',
        'rgba(14, 165, 233, 0.84)',
        'rgba(16, 185, 129, 0.82)',
        'rgba(99, 102, 241, 0.8)',
        'rgba(245, 158, 11, 0.8)'
      ],
      borderRadius: 8,
      borderSkipped: false,
      barThickness: 22
    }]
  };

  const commonTooltip = {
    backgroundColor: '#0f172a',
    titleColor: '#f8fafc',
    bodyColor: '#e2e8f0',
    padding: 10,
    cornerRadius: 8,
    displayColors: false
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...commonTooltip,
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} hrs logged`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { family: 'Inter', size: 12 } },
        grid: { display: false },
        border: { display: false }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: '#64748b',
          font: { family: 'Inter', size: 12 },
          callback: (value) => `${value}h`
        },
        grid: { color: '#eef2f7', tickLength: 0 },
        border: { display: false, dash: [4, 4] }
      }
    }
  };

  const horizontalBarOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        ...commonTooltip,
        callbacks: {
          label: (ctx) => `${ctx.parsed.x} lifetime hrs`
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          color: '#64748b',
          font: { family: 'Inter', size: 12 },
          callback: (value) => `${value}h`
        },
        grid: { color: '#eef2f7' },
        border: { display: false }
      },
      y: {
        ticks: { color: '#0f172a', font: { family: 'Inter', size: 12, weight: '600' } },
        grid: { display: false },
        border: { display: false }
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Company-wide lifetime analytics and performance leaderboard.</p>
        </div>
        <div className="period-badge">
          <HiOutlineCalendar size={15} />
          FY {new Date().getFullYear()} Overview
        </div>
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
            <div className="stat-value green" style={{ fontSize: '18px', wordBreak: 'break-word' }}>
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
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Company Monthly Growth ({new Date().getFullYear()})</h3>
              <p className="chart-subtitle">Total company hours logged per month across all employees.</p>
            </div>
            <span className="chart-metric-chip">{ytdHours} hrs YTD</span>
          </div>
          <div className="chart-canvas-wrap">
            <Line data={lineData} options={lineOptions} />
          </div>
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
            Peak month: <strong style={{ color: 'var(--text-primary)' }}>{peakMonthLabel}</strong>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Top 5 Employees Leaderboard</h3>
              <p className="chart-subtitle">Highest performing employees based on all-time logged hours.</p>
            </div>
            <span className="chart-metric-chip">Top {leaderboardData.length}</span>
          </div>
          {leaderboardData.length > 0 ? (
            <div className="chart-canvas-wrap">
              <Bar data={barData} options={horizontalBarOptions} />
            </div>
          ) : (
            <div style={{ padding: '72px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              No timesheet data logged yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
