import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowLeft } from 'react-icons/hi';
import { authAPI } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('employee');
  const [message, setMessage] = useState('');
  const [resetPath, setResetPath] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMessage(''); setResetPath(''); setLoading(true);
    try {
      const res = await authAPI.forgotPassword({ email: email.trim(), role });
      setMessage(res.data.message);
      if (res.data.resetPath) {
        setResetPath(res.data.resetPath);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Link to="/login" className="auth-back-link">
        <HiOutlineArrowLeft size={16} />
        <span>Back to Login</span>
      </Link>
      <div className="login-card">
        <div className="auth-brand">
          <img src={`${import.meta.env.BASE_URL}solvency-logo.svg`} alt="Solvency Inc." className="auth-brand-logo" />
          <span className="auth-brand-name">Solvency Inc.</span>
        </div>
        <h1>Forgot Password</h1>
        <p className="subtitle">Enter your email to receive a password reset link</p>
        {error && <div className="login-error">{error}</div>}
        {message && (
          <div style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)', color: '#047857', padding: '12px 14px', borderRadius: '10px', fontSize: '13.5px', marginBottom: '18px' }}>
            <div>{message}</div>
            {resetPath && (
              <Link
                to={resetPath}
                className="btn btn-primary"
                style={{ display: 'inline-block', marginTop: '10px', width: '100%', textAlign: 'center', padding: '10px', textDecoration: 'none' }}
              >
                Create New Password →
              </Link>
            )}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Account Type</label>
            <div className="role-switcher" role="tablist" aria-label="Select account type">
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
            <label>Email</label>
            <input type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px' }} disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <div className="login-footer">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
