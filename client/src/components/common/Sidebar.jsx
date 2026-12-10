import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineViewGrid, HiOutlineUsers, HiOutlineClock, HiOutlineDocumentReport, HiOutlineCalendar, HiOutlineCog, HiOutlineHome, HiOutlineUser, HiOutlineLogout, HiOutlineKey, HiOutlineBriefcase, HiOutlineInbox, HiOutlineAdjustments } from 'react-icons/hi';

const adminLinks = [
  { to: '/admin/dashboard', icon: <HiOutlineViewGrid />, label: 'Dashboard' },
  { to: '/admin/employees', icon: <HiOutlineUsers />, label: 'Employees' },
  { to: '/admin/timesheets', icon: <HiOutlineClock />, label: 'TimeSheet' },
  { to: '/admin/reports', icon: <HiOutlineDocumentReport />, label: 'Reports' },
  { to: '/admin/holidays', icon: <HiOutlineCalendar />, label: 'Manage Holidays' },
  { to: '/admin/careers', icon: <HiOutlineBriefcase />, label: 'Careers' },
  { to: '/admin/inbox', icon: <HiOutlineInbox />, label: 'Inbox' },
  { to: '/admin/platform-settings', icon: <HiOutlineAdjustments />, label: 'Platform Settings' },
  { to: '/admin/settings', icon: <HiOutlineCog />, label: 'Settings' },
];

const employeeLinks = [
  { to: '/employee/dashboard', icon: <HiOutlineHome />, label: 'Home' },
  { to: '/employee/timesheet', icon: <HiOutlineClock />, label: 'TimeSheet' },
  { to: '/employee/profile', icon: <HiOutlineUser />, label: 'Profile' },
  { to: '/employee/change-password', icon: <HiOutlineKey />, label: 'Change Password' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin' ? adminLinks : employeeLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">S</div>
        <span className="sidebar-title">Solvency Inc</span>
      </div>
      <nav className="sidebar-nav">
        {links.map(link => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <HiOutlineLogout size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
