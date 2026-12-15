import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeOff, HiOutlineArrowLeft } from 'react-icons/hi';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const [role, setRole] = useState('employee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email.trim(), password, role);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <a
        href={import.meta.env.VITE_WEBSITE_URL || (import.meta.env.PROD ? '/' : 'http://localhost:3000/')}
        className="auth-back-link"
      >
        <HiOutlineArrowLeft size={16} />
        <span>Back to Website</span>
      </a>
      <div className="login-card">
        <div className="auth-brand">
          <img src={`${import.meta.env.BASE_URL}solvency-logo.svg`} alt="Solvency Inc." className="auth-brand-logo" />
          <span className="auth-brand-name">Solvency Inc.</span>
        </div>
        <h1>Welcome Back</h1>
        <p className="subtitle">Sign in to access your operations portal</p>
        {error && <div className="login-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Portal Role</label>
            <div className="role-switcher" role="tablist" aria-label="Select portal role">
              <button
                type="button"
                role="tab"
                aria-selected={role === 'employee'}
                className={`role-switcher-btn ${role === 'employee' ? 'active' : ''}`}
                onClick={() => setRole('employee')}
              >
                Employee
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'admin'}
                className={`role-switcher-btn ${role === 'admin' ? 'active' : ''}`}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
            </div>
          </div>
          <div className="input-group">
            <label>Email or Employee ID</label>
            <input
              type="text"
              autoComplete="username"
              placeholder={role === 'admin' ? 'admin@solvency.us' : 'name@solvency.us or SOL202512'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="login-footer">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>
      </div>
    </div>
  );
}
