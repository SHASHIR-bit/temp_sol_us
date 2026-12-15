import { useState, useEffect } from 'react';
import { timesheetAPI, holidayAPI } from '../../services/api';
import { HiOutlineClock, HiOutlineTrendingUp, HiOutlineStar, HiOutlineCalendar } from 'react-icons/hi';
import { Bar, PolarArea } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function EmployeeDashboard() {
  const [stats, setStats] = useState(null);
  const [monthProgress, setMonthProgress] = useState({ logged: 0, target: 160 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const [statsRes, entriesRes, hoursRes] = await Promise.all([
        timesheetAPI.getMyStats(),
        timesheetAPI.getMyEntries({ month, year }),
        holidayAPI.getWorkingHours({ month, year })
      ]);

      setStats(statsRes.data);
      const logged = (entriesRes.data || []).reduce((sum, e) => sum + (Number(e.workingHours) || 0), 0);
      const target = hoursRes.data?.totalHours || 0;
      setMonthProgress({ logged, target });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const currentMonthIdx = new Date().getMonth();
  const yearTrend = stats?.currentYearTrend || Array(12).fill(0);
  const ytdHours = yearTrend.reduce((sum, v) => sum + (Number(v) || 0), 0);

  const barData = {
    labels: MONTHS,
    datasets: [{
      label: 'Hours Logged',
      data: yearTrend,
      backgroundColor: yearTrend.map((_, idx) =>
        idx === currentMonthIdx ? '#2563eb' : 'rgba(37, 99, 235, 0.28)'
      ),
      hoverBackgroundColor: '#1d4ed8',
      borderRadius: 8,
      borderSkipped: false
    }]
  };

  const polarData = {
    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    datasets: [{
      label: 'Lifetime Hours',
      data: stats?.dayOfWeekData || Array(7).fill(0),
      backgroundColor: [
        'rgba(37, 99, 235, 0.75)',
        'rgba(14, 165, 233, 0.72)',
        'rgba(16, 185, 129, 0.72)',
        'rgba(99, 102, 241, 0.72)',
        'rgba(245, 158, 11, 0.72)',
        'rgba(100, 116, 139, 0.55)',
        'rgba(148, 163, 184, 0.48)'
      ],
      borderWidth: 2,
      borderColor: '#ffffff'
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

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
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
        grid: { color: '#eef2f7' },
        border: { display: false }
      }
    }
  };

  const polarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#475569',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 14,
          font: { family: 'Inter', size: 12, weight: '500' }
        }
      },
      tooltip: {
        ...commonTooltip,
        callbacks: {
          label: (ctx) => `${ctx.label}: ${ctx.parsed.r} hrs`
        }
      }
    },
    scales: {
      r: {
        ticks: { display: false },
        grid: { color: '#e2e8f0' },
        angleLines: { color: '#e2e8f0' }
      }
    }
  };

  const progressPct = monthProgress.target > 0
    ? Math.min(100, Math.round((monthProgress.logged / monthProgress.target) * 100))
    : 0;
  const currentMonthName = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome to Solvency Inc</h1>
          <p className="page-subtitle">Your lifetime productivity insights and monthly target pacing.</p>
        </div>
        <div className="period-badge">
          <HiOutlineCalendar size={15} />
          {currentMonthName}
        </div>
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

      {/* Minimalistic Current-Month Target Pacing Bar */}
      <div className="card" style={{ marginBottom: 18, padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              {currentMonthName} Goal Progress
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              {monthProgress.logged} hrs logged out of {monthProgress.target} standard hours
            </div>
          </div>
          <span className="chart-metric-chip">{progressPct}% Complete</span>
        </div>
        <div className="goal-progress-track">
          <div className="goal-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Productivity by Day of Week (All-Time)</h3>
              <p className="chart-subtitle">Distribution of logged working hours across weekdays.</p>
            </div>
          </div>
          <div className="chart-canvas-wrap" style={{ maxWidth: 420, margin: '0 auto' }}>
            <PolarArea data={polarData} options={polarOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Monthly Growth Trend ({new Date().getFullYear()})</h3>
              <p className="chart-subtitle">Your total hours logged per month this year.</p>
            </div>
            <span className="chart-metric-chip">{ytdHours} hrs YTD</span>
          </div>
          <div className="chart-canvas-wrap">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
