import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { HiOutlineDatabase, HiOutlineMail, HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineAdjustments } from 'react-icons/hi';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{
        width: 52,
        height: 28,
        borderRadius: 999,
        border: 'none',
        padding: 3,
        cursor: 'pointer',
        background: checked ? '#2563eb' : '#cbd5e1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
        transition: 'background 0.2s ease',
        flexShrink: 0
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
        }}
      />
    </button>
  );
}

export default function AdminPlatformSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailProviderConfigured, setEmailProviderConfigured] = useState(false);
  const [form, setForm] = useState({
    saveReportsToDatabase: true,
    sendReportsViaEmail: true,
    timesheetEmailFrom: 'timesheets@solvency.us',
    timesheetEmailTo: 'timesheets@solvency.us',
    timesheetEmailCc: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await adminAPI.getPlatformSettings();
      setForm({
        saveReportsToDatabase: Boolean(res.data.saveReportsToDatabase),
        sendReportsViaEmail: Boolean(res.data.sendReportsViaEmail),
        timesheetEmailFrom: res.data.timesheetEmailFrom || 'timesheets@solvency.us',
        timesheetEmailTo: res.data.timesheetEmailTo || 'timesheets@solvency.us',
        timesheetEmailCc: res.data.timesheetEmailCc || ''
      });
      setEmailProviderConfigured(Boolean(res.data.emailProviderConfigured));
    } catch (err) {
      toast.error('Failed to load platform settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (field, nextValue) => {
    const updated = { ...form, [field]: nextValue };
    if (!updated.saveReportsToDatabase && !updated.sendReportsViaEmail) {
      toast.warning('At least one destination (Database or Email) must remain enabled.');
      return;
    }

    setForm(updated);
    setSaving(true);
    try {
      const res = await adminAPI.updatePlatformSettings(updated);
      setEmailProviderConfigured(Boolean(res.data.emailProviderConfigured));
      toast.success('Platform settings updated!');
    } catch (err) {
      setForm(form);
      toast.error(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAddresses = async (e) => {
    e.preventDefault();
    if (!form.saveReportsToDatabase && !form.sendReportsViaEmail) {
      toast.warning('At least one destination (Database or Email) must remain enabled.');
      return;
    }
    setSaving(true);
    try {
      const res = await adminAPI.updatePlatformSettings(form);
      setEmailProviderConfigured(Boolean(res.data.emailProviderConfigured));
      toast.success('Email routing saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Platform Settings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Control how employee timesheet report files are transferred and stored.
          </p>
        </div>
      </div>

      {/* Report Transfer Toggles */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-md)',
            background: 'rgba(37,99,235,0.1)', color: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
          }}>
            <HiOutlineAdjustments />
          </div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Report Delivery & Storage</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              When both are enabled, Email runs first as the primary transfer, followed by Database storage.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Toggle 1: Send via Email */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
            padding: '18px 20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
            background: form.sendReportsViaEmail ? '#f8fafc' : '#ffffff'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 'var(--radius-md)',
                background: 'rgba(5,150,105,0.1)', color: 'var(--success)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
              }}>
                <HiOutlineMail />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Send Reports via Email</span>
                  <span style={{
                    padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                    background: form.sendReportsViaEmail ? 'rgba(5,150,105,0.12)' : '#f3f4f6',
                    color: form.sendReportsViaEmail ? 'var(--success)' : 'var(--text-muted)'
                  }}>
                    {form.sendReportsViaEmail ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Automatically emails the attached PDF/report file, employee details, and timestamps on upload.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={form.sendReportsViaEmail}
              onChange={(val) => handleToggle('sendReportsViaEmail', val)}
              label="Toggle sending reports via email"
            />
          </div>

          {/* Toggle 2: Save in Database */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
            padding: '18px 20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
            background: form.saveReportsToDatabase ? '#f8fafc' : '#ffffff'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 'var(--radius-md)',
                background: 'rgba(37,99,235,0.1)', color: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
              }}>
                <HiOutlineDatabase />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Save Reports in Database</span>
                  <span style={{
                    padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                    background: form.saveReportsToDatabase ? 'rgba(37,99,235,0.12)' : '#f3f4f6',
                    color: form.saveReportsToDatabase ? 'var(--primary)' : 'var(--text-muted)'
                  }}>
                    {form.saveReportsToDatabase ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Stores uploaded report files in Cloudflare R2 and indexes records in D1 so Admins can download them in Admin → Reports.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={form.saveReportsToDatabase}
              onChange={(val) => handleToggle('saveReportsToDatabase', val)}
              label="Toggle saving reports in database"
            />
          </div>
        </div>
      </div>

      {/* Email Routing Configuration */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Email Service Routing</h3>
          {emailProviderConfigured ? (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600,
              background: 'rgba(5,150,105,0.1)', color: 'var(--success)'
            }}>
              <HiOutlineCheckCircle size={16} /> Email Provider Connected
            </span>
          ) : (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600,
              background: 'rgba(217,119,6,0.12)', color: 'var(--warning)'
            }}>
              <HiOutlineExclamationCircle size={16} /> Configure GoDaddy SMTP secrets (EMAIL_USER / EMAIL_PASS) or Resend / Brevo keys in Worker secrets
            </span>
          )}
        </div>

        <form onSubmit={handleSaveAddresses}>
          <div className="form-grid">
            <div className="input-group">
              <label>Sender Email (From)</label>
              <input
                type="email"
                value={form.timesheetEmailFrom}
                onChange={(e) => setForm((p) => ({ ...p, timesheetEmailFrom: e.target.value }))}
                placeholder="timesheets@solvency.us"
                required
              />
            </div>
            <div className="input-group">
              <label>Recipient Emails (To — comma-separated)</label>
              <input
                type="text"
                value={form.timesheetEmailTo}
                onChange={(e) => setForm((p) => ({ ...p, timesheetEmailTo: e.target.value }))}
                placeholder="timesheets@solvency.us, hr@solvency.us"
                required
              />
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label>CC Emails (Optional — comma-separated)</label>
              <input
                type="text"
                value={form.timesheetEmailCc}
                onChange={(e) => setForm((p) => ({ ...p, timesheetEmailCc: e.target.value }))}
                placeholder="manager@solvency.us, payroll@solvency.us"
              />
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                Separate multiple email addresses with commas. Subject automatically uses &quot;Employee Name — Timestamp&quot;.
              </p>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Email Routing'}
          </button>
        </form>
      </div>
    </div>
  );
}
