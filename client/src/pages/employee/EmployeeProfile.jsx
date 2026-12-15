import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { employeeAPI } from '../../services/api';
import { toast } from 'react-toastify';

export default function EmployeeProfile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', dateOfBirth: '',
    idNumber: '', designation: '', currentAddress: ''
  });

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
        idNumber: user.idNumber || '',
        designation: user.designation || '',
        currentAddress: user.currentAddress || ''
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const res = await employeeAPI.updateProfile(form);
      setUser(prev => ({ ...prev, ...res.data }));
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        {!editing && (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
        )}
      </div>

      <div className="card">
        <div className="form-grid">
          <div className="input-group">
            <label>First Name</label>
            <input value={form.firstName} onChange={e => handleChange('firstName', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group">
            <label>Last Name</label>
            <input value={form.lastName} onChange={e => handleChange('lastName', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
          </div>
          <div className="input-group">
            <label>Phone</label>
            <input value={form.phone} onChange={e => handleChange('phone', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group">
            <label>Date of Birth</label>
            <input type="date" value={form.dateOfBirth} onChange={e => handleChange('dateOfBirth', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group">
            <label>ID Number</label>
            <input value={form.idNumber} onChange={e => handleChange('idNumber', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group">
            <label>Employee ID</label>
            <input value={user?.employeeId || ''} disabled style={{ opacity: 0.6 }} />
          </div>
          <div className="input-group">
            <label>Designation</label>
            <input value={form.designation} onChange={e => handleChange('designation', e.target.value)} disabled={!editing} />
          </div>
          <div className="input-group form-full">
            <label>Current Address</label>
            <textarea value={form.currentAddress} onChange={e => handleChange('currentAddress', e.target.value)} disabled={!editing} rows={3} />
          </div>
        </div>

        {editing && (
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
          </div>
        )}
      </div>
    </div>
  );
}
