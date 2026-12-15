import { useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { HiOutlineEye, HiOutlineEyeOff, HiOutlineArrowLeft } from 'react-icons/hi';
import { authAPI } from '../../services/api';

export default function ResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') || 'employee';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setError('');
    try {
      await authAPI.resetPassword(token, { password, role });
      setMessage('Password reset successful! Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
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
        <h1>Reset Password</h1>
        <p className="subtitle">Enter your new password</p>
        {error && <div className="login-error">{error}</div>}
        {message && <div style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)', color: '#047857', padding: '10px 14px', borderRadius: '10px', fontSize: '13.5px', marginBottom: '18px' }}>{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>New Password</label>
            <div className="password-input-wrap">
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Enter new password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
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
          <div className="input-group">
            <label>Confirm Password</label>
            <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px' }}>
            Reset Password
          </button>
        </form>
        <div className="login-footer"><Link to="/login">Back to Login</Link></div>
      </div>
    </div>
  );
}
