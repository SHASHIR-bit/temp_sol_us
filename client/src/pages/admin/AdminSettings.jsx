import { useState } from 'react';
import { adminAPI, authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { HiOutlineKey, HiOutlineUserAdd, HiOutlineMail, HiOutlineCheckCircle } from 'react-icons/hi';

export default function AdminSettings() {
  // Change Password state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);

  // Create Admin state
  const [adminForm, setAdminForm] = useState({
    firstName: '', lastName: '', email: '', designation: '', password: '', confirmPassword: ''
  });
  const [adminLoading, setAdminLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Handle Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setPwLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      toast.success('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setPwLoading(false);
    }
  };

  // Handle Create Admin
  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setSuccessMessage('');

    if (!adminForm.firstName || !adminForm.email || !adminForm.password) {
      toast.error('First Name, Email, and Password are required');
      return;
    }
    if (adminForm.password !== adminForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (adminForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setAdminLoading(true);
    try {
      const res = await adminAPI.createAdmin(adminForm);
      setSuccessMessage(res.data.message || 'Admin created successfully! A verification email has been sent.');
      toast.success('Admin created!');
      setAdminForm({ firstName: '', lastName: '', email: '', designation: '', password: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create admin');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: 24 }}>Admin Settings</h1>

      {/* Change Password Section */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-md)',
            background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
          }}>
            <HiOutlineKey />
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Change Password</h3>
        </div>

        <form onSubmit={handleChangePassword}>
          <div className="form-grid">
            <div className="input-group">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                required
              />
            </div>
            <div className="input-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={pwForm.newPassword}
                onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                required
                minLength={6}
              />
            </div>
            <div className="input-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ marginTop: 8 }}
            disabled={pwLoading}
          >
            {pwLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Create New Admin Section */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-md)',
            background: 'rgba(16,185,129,0.1)', color: 'var(--success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
          }}>
            <HiOutlineUserAdd />
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Create New Admin</h3>
        </div>

        {successMessage && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 20
          }}>
            <HiOutlineCheckCircle style={{ color: 'var(--success)', fontSize: 20, flexShrink: 0 }} />
            <div>
              <p style={{ color: 'var(--success)', fontWeight: 600, fontSize: 14 }}>{successMessage}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                <HiOutlineMail style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Verification email sent to the new admin&apos;s email address
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleCreateAdmin}>
          <div className="form-grid">
            <div className="input-group">
              <label>First Name *</label>
              <input
                placeholder="First Name"
                value={adminForm.firstName}
                onChange={e => setAdminForm(p => ({ ...p, firstName: e.target.value }))}
                required
              />
            </div>
            <div className="input-group">
              <label>Last Name</label>
              <input
                placeholder="Last Name"
                value={adminForm.lastName}
                onChange={e => setAdminForm(p => ({ ...p, lastName: e.target.value }))}
              />
            </div>
            <div className="input-group">
              <label>Email *</label>
              <input
                type="email"
                placeholder="admin@email.com"
                value={adminForm.email}
                onChange={e => setAdminForm(p => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div className="input-group">
              <label>Designation</label>
              <input
                placeholder="e.g. System Administrator"
                value={adminForm.designation}
                onChange={e => setAdminForm(p => ({ ...p, designation: e.target.value }))}
              />
            </div>
            <div className="input-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={adminForm.password}
                onChange={e => setAdminForm(p => ({ ...p, password: e.target.value }))}
                required
                minLength={6}
              />
            </div>
            <div className="input-group">
              <label>Confirm Password *</label>
              <input
                type="password"
                placeholder="Confirm password"
                value={adminForm.confirmPassword}
                onChange={e => setAdminForm(p => ({ ...p, confirmPassword: e.target.value }))}
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-success"
            style={{ marginTop: 8 }}
            disabled={adminLoading}
          >
            <HiOutlineUserAdd />
            {adminLoading ? 'Creating...' : 'Create Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
