import { useState, useEffect } from 'react';
import { careersAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { HiOutlineBriefcase, HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';

const API_ORIGIN = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000/api')).replace(/\/api\/?$/, '');
const resolveFileHref = (url) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function AdminCareers() {
  const [activeTab, setActiveTab] = useState('postings'); // postings | applications
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Job Form State
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: '', department: '', location: '', employmentType: 'Full-time', description: '', requirements: ''
  });

  // App Details Modal
  const [selectedApp, setSelectedApp] = useState(null);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await careersAPI.adminGetJobs();
      setJobs(res.data);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      setLoading(true);
      const res = await careersAPI.adminGetApplications();
      setApplications(res.data);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'postings') loadJobs();
    else loadApplications();
  }, [activeTab]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const requirementsArr = jobForm.requirements.split('\n').filter(r => r.trim());
      await careersAPI.adminCreateJob({ ...jobForm, requirements: requirementsArr });
      toast.success('Job posting created successfully!');
      setShowJobModal(false);
      setJobForm({ title: '', department: '', location: '', employmentType: 'Full-time', description: '', requirements: '' });
      loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create job');
    }
  };

  const handleToggleJobStatus = async (id, currentStatus) => {
    try {
      await careersAPI.adminUpdateJob(id, { isActive: !currentStatus });
      toast.success(`Job marked as ${!currentStatus ? 'Active' : 'Closed'}`);
      loadJobs();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleUpdateAppStatus = async (id, status) => {
    try {
      await careersAPI.adminUpdateApplicationStatus(id, status);
      toast.success(`Application marked as ${status}`);
      loadApplications();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <h1 className="page-title">Careers Management</h1>
        {activeTab === 'postings' && (
          <button className="btn btn-primary" onClick={() => setShowJobModal(true)}>+ New Posting</button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
        <button 
          className={`btn ${activeTab === 'postings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('postings')}
        >
          <HiOutlineBriefcase /> Job Postings
        </button>
        <button 
          className={`btn ${activeTab === 'applications' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('applications')}
        >
          <HiOutlineDocumentText /> Applications
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : activeTab === 'postings' ? (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title & Dept</th>
                <th>Location / Type</th>
                <th>Status</th>
                <th>Applications</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>No job postings found.</td></tr>
              ) : jobs.map(job => (
                <tr key={job._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{job.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{job.department}</div>
                  </td>
                  <td>
                    <div>{job.location}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{job.employmentType}</div>
                  </td>
                  <td>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '99px', fontSize: 12, fontWeight: 600,
                      background: job.isActive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      color: job.isActive ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {job.isActive ? 'Active' : 'Closed'}
                    </span>
                  </td>
                  <td><strong>{job.applicationCount}</strong> candidates</td>
                  <td>
                    <button 
                      className={`btn btn-sm ${job.isActive ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => handleToggleJobStatus(job._id, job.isActive)}
                    >
                      {job.isActive ? 'Close Job' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job Title</th>
                <th>Resume</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>No applications received yet.</td></tr>
              ) : applications.map(app => (
                <tr key={app._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.firstName} {app.lastName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.email} • {app.phone}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{app.jobId?.title || 'Unknown Job'}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <a href={resolveFileHref(app.resumeUrl)} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 500, textDecoration: 'none', fontSize: 13 }}>
                        View Resume
                      </a>
                      <button onClick={() => setSelectedApp(app)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', textDecoration: 'underline', cursor: 'pointer', fontSize: 13, textAlign: 'left', padding: 0 }}>
                        Full Details
                      </button>
                    </div>
                  </td>
                  <td>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '99px', fontSize: 12, fontWeight: 600,
                      background: app.status === 'Hired' ? 'rgba(16,185,129,0.1)' : app.status === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
                      color: app.status === 'Hired' ? 'var(--success)' : app.status === 'Rejected' ? 'var(--danger)' : 'var(--primary)'
                    }}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <select 
                        value={app.status} 
                        onChange={(e) => handleUpdateAppStatus(app._id, e.target.value)}
                        style={{ padding: '6px 12px', width: 140, fontSize: 13 }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Interview">Interview</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Hired">Hired</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* New Job Modal */}
      {showJobModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2 className="modal-title">Create Job Posting</h2>
              <button className="modal-close" onClick={() => setShowJobModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateJob}>
              <div className="form-grid">
                <div className="input-group">
                  <label>Job Title</label>
                  <input required value={jobForm.title} onChange={e => setJobForm({...jobForm, title: e.target.value})} placeholder="e.g. Senior Frontend Engineer" />
                </div>
                <div className="input-group">
                  <label>Department</label>
                  <input required value={jobForm.department} onChange={e => setJobForm({...jobForm, department: e.target.value})} placeholder="e.g. Engineering" />
                </div>
                <div className="input-group">
                  <label>Location</label>
                  <input required value={jobForm.location} onChange={e => setJobForm({...jobForm, location: e.target.value})} placeholder="e.g. Remote, USA" />
                </div>
                <div className="input-group">
                  <label>Employment Type</label>
                  <select value={jobForm.employmentType} onChange={e => setJobForm({...jobForm, employmentType: e.target.value})}>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="input-group form-full">
                  <label>Job Description</label>
                  <textarea required value={jobForm.description} onChange={e => setJobForm({...jobForm, description: e.target.value})} placeholder="Describe the role..." style={{ height: 120 }} />
                </div>
                <div className="input-group form-full">
                  <label>Requirements (one per line)</label>
                  <textarea required value={jobForm.requirements} onChange={e => setJobForm({...jobForm, requirements: e.target.value})} placeholder="- 5+ years React experience&#10;- Excellent communication skills" style={{ height: 120 }} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowJobModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Posting</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicant Details Modal */}
      {selectedApp && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2 className="modal-title">Applicant Details</h2>
              <button className="modal-close" onClick={() => setSelectedApp(null)}>×</button>
            </div>
            <div style={{ padding: '0 20px 20px', fontSize: '14px', lineHeight: 1.8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 16, marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{selectedApp.title} {selectedApp.firstName} {selectedApp.lastName}</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Applied for: {selectedApp.jobId?.title}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ 
                      padding: '4px 10px', borderRadius: '99px', fontSize: 12, fontWeight: 600,
                      background: selectedApp.status === 'Hired' ? 'rgba(16,185,129,0.1)' : selectedApp.status === 'Rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
                      color: selectedApp.status === 'Hired' ? 'var(--success)' : selectedApp.status === 'Rejected' ? 'var(--danger)' : 'var(--primary)'
                    }}>
                      {selectedApp.status}
                  </span>
                </div>
              </div>
              
              <div className="form-grid">
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', fontWeight: 600 }}>Contact Info</p>
                  <p><strong>Email:</strong> {selectedApp.email}</p>
                  <p><strong>Phone:</strong> {selectedApp.phone}</p>
                  <p><strong>Address:</strong><br/>
                    {selectedApp.address}<br/>
                    {selectedApp.city}, {selectedApp.state} {selectedApp.postalCode}
                  </p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', fontWeight: 600 }}>Compliance</p>
                  <p><strong>Over 18:</strong> {selectedApp.isOver18 ? 'Yes' : 'No'}</p>
                  <p><strong>Authorized to Work:</strong> {selectedApp.authorizedToWork ? 'Yes' : 'No'}</p>
                  <p><strong>Sponsorship Required:</strong> {selectedApp.sponsorshipRequired ? 'Yes' : 'No'}</p>
                  <p style={{ marginTop: 12 }}><strong>Resume:</strong> <a href={resolveFileHref(selectedApp.resumeUrl)} target="_blank" rel="noreferrer">Download PDF</a></p>
                </div>

                <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 8 }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Experience History</p>
                  {selectedApp.experience && selectedApp.experience.length > 0 ? selectedApp.experience.map((exp, i) => (
                    <div key={i} style={{ background: 'var(--bg-secondary)', padding: '12px', borderRadius: 8, marginBottom: 8 }}>
                      <p style={{ fontWeight: 600, marginBottom: 2 }}>{exp.jobTitle} at {exp.employerName}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{exp.startMonth}/{exp.startYear} - {exp.endMonth}/{exp.endYear}</p>
                      {exp.achievements && <p style={{ fontSize: 13 }}>{exp.achievements}</p>}
                    </div>
                  )) : <p>No experience provided.</p>}
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Education</p>
                  {selectedApp.education && selectedApp.education.length > 0 ? selectedApp.education.map((edu, i) => (
                    <div key={i} style={{ background: 'var(--bg-secondary)', padding: '12px', borderRadius: 8, marginBottom: 8 }}>
                      <p style={{ fontWeight: 600, marginBottom: 2 }}>{edu.degree}</p>
                      <p style={{ fontSize: 13 }}>{edu.institution} ({edu.yearGraduated})</p>
                    </div>
                  )) : <p>No education provided.</p>}
                </div>

                {selectedApp.coverLetter && (
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 8 }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', fontWeight: 600 }}>Cover Letter</p>
                    <div style={{ background: 'var(--bg-secondary)', padding: 12, borderRadius: 8, marginTop: 4 }}>
                      {selectedApp.coverLetter}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedApp(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
