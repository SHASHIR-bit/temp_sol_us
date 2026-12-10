import { useAuth } from '../../contexts/AuthContext';

export default function Header() {
  const { user } = useAuth();
  const displayName = user?.role === 'admin'
    ? user.name
    : `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email;

  return (
    <header className="header">
      <div className="header-welcome">
        Welcome, <strong>{displayName}</strong> ({user?.role})
      </div>
      <div className="header-right">
        <div className="avatar">
          {(displayName || 'U').charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
