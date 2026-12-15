import { useAuth } from '../../contexts/AuthContext';
import { HiOutlineMenu } from 'react-icons/hi';

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const displayName = user?.role === 'admin'
    ? user.name
    : `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email;

  const initials = (displayName || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

  const subtitle = user?.role === 'admin'
    ? (user?.email || 'Administrator')
    : (user?.employeeId ? `${user.employeeId}${user?.designation ? ` · ${user.designation}` : ''}` : user?.email);

  return (
    <header className="header">
      <div className="header-left">
        {onMenuClick && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onMenuClick}
            aria-label="Open navigation"
          >
            <HiOutlineMenu size={20} />
          </button>
        )}
        <div className="header-welcome">
          Welcome back, <strong>{displayName}</strong>
          <span className={`role-pill ${user?.role === 'admin' ? 'admin' : 'employee'}`}>
            {user?.role === 'admin' ? 'Admin' : 'Employee'}
          </span>
        </div>
      </div>
      <div className="header-right">
        <div className="header-user-chip">
          <div className="header-user-meta">
            <span className="header-user-name">{displayName}</span>
            {subtitle && <span className="header-user-sub">{subtitle}</span>}
          </div>
          <div className="avatar" title={displayName}>
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
