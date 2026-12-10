import { useState } from 'react';
import { Link } from 'react-router-dom';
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
      const res = await authAPI.forgotPassword({ email, role });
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
      <div className="login-card">
        <h1>Forgot Password</h1>
        <p className="subtitle">Enter your email to receive a reset link</p>
        {error && <div className="login-error">{error}</div>}
        {message && (
          <div style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '12px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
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
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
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
