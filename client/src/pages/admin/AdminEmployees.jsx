import { useState, useEffect } from 'react';
import { employeeAPI } from '../../services/api';
import { toast } from 'react-toastify';
import Modal from '../../components/common/Modal';
import { HiOutlineSearch, HiOutlinePlus, HiOutlineEye, HiOutlinePencil, HiOutlineTrash, HiOutlineRefresh } from 'react-icons/hi';

const generateTempPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pwd = 'Sol#';
  for (let i = 0; i < 6; i++) {
    pwd += chars[Math.floor(Math.random() * chars.length)];
  }
  return pwd;
};

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [addForm, setAddForm] = useState({ employeeId: '', email: '', password: '' });
  const [editForm, setEditForm] = useState({ employeeId: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadEmployees = async () => {
    try {
      const res = await employeeAPI.getAll(search);
      setEmployees(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadEmployees(); }, [search]);

  const handleAdd = async () => {
    if (!addForm.employeeId || !addForm.email || !addForm.password) {
      toast.error('Fill Employee ID, Email, and Temporary Password');
      return;
    }
    if (addForm.password.trim().length < 6) {
      toast.error('Temporary password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    try {
      const res = await employeeAPI.create(addForm);
      if (res.data?.emailSent) {
        toast.success(`Employee login created! Credentials & reset instructions emailed to ${res.data.email}.`);
      } else {
        toast.warning(`Employee login created, but email was not sent (${res.data?.emailMessage || 'share password manually'}).`);
      }
      setAddModal(false);
      setAddForm({ employeeId: '', email: '', password: '' });
      loadEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async () => {
    if (editForm.password && editForm.password.trim().length < 6) {
      toast.error('Temporary password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    try {
      const res = await employeeAPI.update(editModal._id, editForm);
      if (res.data?.emailAttempted) {
        if (res.data.emailSent) {
          toast.success(`Employee updated & new temporary password emailed to ${res.data.email}!`);
        } else {
          toast.warning(`Employee updated, but email failed (${res.data.emailMessage || 'share password manually'}).`);
        }
      } else {
        toast.success('Employee updated!');
      }
      setEditModal(null);
      loadEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    const expected = `DELETE ${deleteModal.firstName || deleteModal.employeeId}`.toUpperCase();
    if (deleteConfirm.toUpperCase() !== expected) {
      toast.error(`Type "DELETE ${deleteModal.firstName || deleteModal.employeeId}" to confirm`);
      return;
    }
    try {
      await employeeAPI.delete(deleteModal._id);
      toast.success('Employee deleted!');
      setDeleteModal(null);
      setDeleteConfirm('');
      loadEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const openEdit = (emp) => {
    setEditForm({ employeeId: emp.employeeId, email: emp.email, password: '' });
    setEditModal(emp);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Employee Management</h1>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <HiOutlinePlus /> Add Employee
        </button>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="search-input">
            <HiOutlineSearch className="search-icon" />
            <input placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee ID</th><th>First Name</th><th>Email</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp._id}>
                <td style={{ color: 'var(--primary-light)', fontWeight: 500 }}>{emp.employeeId}</td>
                <td>{emp.firstName || 'N/A'}</td>
                <td>{emp.email}</td>
                <td>
                  <span style={{
                    padding: '4px 10px', borderRadius: '20px', fontSize: 12, fontWeight: 600,
                    background: emp.status === 'Active' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    color: emp.status === 'Active' ? '#10b981' : '#ef4444'
                  }}>{emp.status}</span>
                </td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }} onClick={() => setViewModal(emp)}><HiOutlineEye /></button>
                  <button className="btn-icon" style={{ background: 'rgba(14,165,233,0.1)', color: '#0ea5e9' }} onClick={() => openEdit(emp)}><HiOutlinePencil /></button>
                  <button className="btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }} onClick={() => setDeleteModal(emp)}><HiOutlineTrash /></button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No employees found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Create Employee Login">
        <div className="form-grid">
          <div className="input-group">
            <label>Employee ID</label>
            <input placeholder="e.g. SOL101226" value={addForm.employeeId} onChange={e => setAddForm(p => ({ ...p, employeeId: e.target.value }))} />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" placeholder="employee@solvency.us" value={addForm.email} onChange={e => setAddForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label>Temporary Password</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Min 6 characters (employee can change via Forgot Password)"
                value={addForm.password}
                onChange={e => setAddForm(p => ({ ...p, password: e.target.value }))}
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setAddForm(p => ({ ...p, password: generateTempPassword() }))}
              >
                <HiOutlineRefresh /> Generate
              </button>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              This temporary password and portal password-reset instructions will be automatically emailed to the employee address entered above.
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setAddModal(false)} disabled={submitting}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAdd} disabled={submitting}>
            {submitting ? 'Creating & Sending...' : 'Create Login'}
          </button>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Employee Details">
        {viewModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              ['Employee ID', viewModal.employeeId],
              ['Email', viewModal.email],
              ['Name', `${viewModal.firstName || ''} ${viewModal.lastName || ''}`.trim() || 'N/A'],
              ['Phone', viewModal.phone || 'N/A'],
              ['Designation', viewModal.designation || 'N/A'],
              ['Status', viewModal.status],
              ['Date of Joining', viewModal.dateOfJoining ? new Date(viewModal.dateOfJoining).toLocaleDateString() : 'N/A'],
              ['Profile Updated', viewModal.profileUpdated ? 'Yes' : 'No'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{label}</span>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title="Edit Employee">
        <div className="form-grid">
          <div className="input-group">
            <label>Employee ID</label>
            <input value={editForm.employeeId} onChange={e => setEditForm(p => ({ ...p, employeeId: e.target.value }))} />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label>New Temporary Password (optional)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Leave blank to keep existing password"
                value={editForm.password}
                onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setEditForm(p => ({ ...p, password: generateTempPassword() }))}
              >
                <HiOutlineRefresh /> Generate
              </button>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setEditModal(null)} disabled={submitting}>Cancel</button>
          <button className="btn btn-primary" onClick={handleEdit} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deleteModal} onClose={() => { setDeleteModal(null); setDeleteConfirm(''); }} title="Delete Employee">
        {deleteModal && (
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              This will permanently delete <strong style={{ color: '#f87171' }}>{deleteModal.firstName || deleteModal.employeeId}</strong> and all their timesheet data.
            </p>
            <div className="input-group">
              <label>Type <strong style={{ color: '#f87171' }}>DELETE {deleteModal.firstName || deleteModal.employeeId}</strong> to confirm</label>
              <input value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} placeholder="Type confirmation..." />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setDeleteModal(null); setDeleteConfirm(''); }}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete Employee</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
