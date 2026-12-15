import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { careersAPI } from '../services/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { HiOutlinePlus, HiOutlineTrash, HiArrowLeft, HiCheckCircle } from 'react-icons/hi';
import PageHeader from '../components/PageHeader';
import Footer from '../components/Footer';

const S = {
  page: { background: '#F5F7FA', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  body: { flex: 1, padding: '28px 16px 48px' },
  wrap: { maxWidth: '780px', margin: '0 auto' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#003366', fontWeight: 600, fontSize: '14px', cursor: 'pointer', marginBottom: '18px', padding: 0 },
  card: { background: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', overflow: 'hidden' },
  cardHead: { background: 'linear-gradient(135deg, #003366 0%, #00509E 100%)', padding: '24px 32px' },
  jobTitle: { color: '#fff', fontSize: '24px', fontWeight: 800, margin: 0 },
  jobMeta: { color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginTop: '6px' },
  progressWrap: { marginTop: '20px' },
  progressLabel: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' },
  progressStep: (active) => ({ color: active ? '#F7931E' : 'rgba(255,255,255,0.45)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }),
  progressTrack: { height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', display: 'flex', gap: '4px' },
  progressBar: (done) => ({ flex: 1, background: done ? '#F7931E' : 'transparent', borderRadius: '4px', transition: 'background 0.4s' }),
  cardBody: { padding: '28px 32px' },
  sectionTitle: { fontSize: '18px', fontWeight: 700, color: '#1a1a2e', marginBottom: '24px', paddingBottom: '12px', borderBottom: '2px solid #F5F7FA' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  grid1: { display: 'grid', gridTemplateColumns: '1fr', gap: '20px' },
  fieldWrap: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: 600, color: '#444', letterSpacing: '0.02em' },
  input: { border: '1.5px solid #E2E8F0', borderRadius: '8px', padding: '11px 14px', fontSize: '14px', color: '#1a1a2e', outline: 'none', background: '#FAFAFA', transition: 'border 0.2s', width: '100%' },
  select: { border: '1.5px solid #E2E8F0', borderRadius: '8px', padding: '11px 14px', fontSize: '14px', color: '#1a1a2e', outline: 'none', background: '#FAFAFA', width: '100%' },
  textarea: { border: '1.5px solid #E2E8F0', borderRadius: '8px', padding: '11px 14px', fontSize: '14px', color: '#1a1a2e', outline: 'none', background: '#FAFAFA', resize: 'vertical', width: '100%', minHeight: '90px' },
  blockCard: { background: '#F8FAFC', border: '1px solid #E8EFF7', borderRadius: '12px', padding: '24px', marginBottom: '16px', position: 'relative' },
  addBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#EEF4FF', color: '#003366', border: '1.5px dashed #93C5FD', borderRadius: '8px', padding: '10px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', marginTop: '4px' },
  removeBtn: { position: 'absolute', top: '16px', right: '16px', background: '#FEE2E2', border: 'none', borderRadius: '6px', padding: '4px 8px', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '36px', paddingTop: '24px', borderTop: '1px solid #F0F0F0' },
  btnSecondary: { border: '1.5px solid #E2E8F0', borderRadius: '8px', padding: '12px 28px', fontWeight: 600, fontSize: '14px', background: '#fff', color: '#555', cursor: 'pointer' },
  btnPrimary: (disabled) => ({ background: disabled ? '#ccc' : 'linear-gradient(135deg, #003366, #00509E)', color: '#fff', border: 'none', borderRadius: '8px', padding: '13px 36px', fontWeight: 700, fontSize: '15px', cursor: disabled ? 'not-allowed' : 'pointer', boxShadow: disabled ? 'none' : '0 4px 16px rgba(0,51,102,0.3)', transition: 'all 0.2s' }),
  fileBox: { border: '2px dashed #CBD5E1', borderRadius: '10px', padding: '28px', textAlign: 'center', background: '#FAFCFF', cursor: 'pointer' },
  reviewRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F5F5F5', fontSize: '14px' },
  reviewLabel: { color: '#888', fontWeight: 500, minWidth: '180px' },
  reviewValue: { color: '#1a1a2e', fontWeight: 600, textAlign: 'right' },
  reviewSection: { background: '#F8FAFC', borderRadius: '10px', padding: '20px 24px', marginBottom: '20px' },
  reviewHead: { fontSize: '14px', fontWeight: 700, color: '#003366', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' },
  successWrap: { textAlign: 'center', padding: '60px 40px' },
  checkIcon: { color: '#16A34A', fontSize: '64px', marginBottom: '20px' },
  successTitle: { fontSize: '28px', fontWeight: 800, color: '#1a1a2e', marginBottom: '12px' },
  successText: { color: '#666', fontSize: '16px', lineHeight: 1.7, maxWidth: '440px', margin: '0 auto 32px' },
};

const STEPS = ['Contact', 'Experience', 'Documents', 'Review'];

export default function JobApplicationFlow() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: 'Mr.', firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', state: '', postalCode: '',
    isOver18: 'true', authorizedToWork: 'true', sponsorshipRequired: 'false', coverLetter: ''
  });
  const [experience, setExperience] = useState([{ employerName: '', jobTitle: '', startMonth: '', startYear: '', endMonth: '', endYear: '', achievements: '' }]);
  const [education, setEducation] = useState([{ degree: '', institution: '', yearGraduated: '' }]);
  const [resume, setResume] = useState(null);

  useEffect(() => {
    careersAPI.getPublicJobs().then(res => {
      const found = res.data.find(j => j._id === jobId);
      if (found) setJob(found); else toast.error('Job not found');
    }).catch(() => toast.error('Failed to load job')).finally(() => setLoading(false));
  }, [jobId]);

  const fd = (field, val) => setFormData(p => ({ ...p, [field]: val }));
  const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const validate = () => {
    if (step === 1) {
      if (!formData.firstName.trim()) { toast.error('First name is required'); return false; }
      if (!formData.lastName.trim()) { toast.error('Last name is required'); return false; }
      if (!isEmail(formData.email)) { toast.error('Please enter a valid email'); return false; }
      if (!formData.phone.trim()) { toast.error('Phone number is required'); return false; }
    }
    if (step === 2) {
      if (!experience[0].employerName.trim()) { toast.error('Please add at least one work experience'); return false; }
      if (!education[0].degree.trim()) { toast.error('Please add at least one education entry'); return false; }
    }
    if (step === 3) {
      if (!resume) { toast.error('Please upload your resume'); return false; }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!resume) return toast.error('Please attach your resume');
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('jobId', jobId);
      Object.keys(formData).forEach(k => data.append(k, formData[k]));
      data.append('experienceData', JSON.stringify(experience.filter(e => e.employerName)));
      data.append('educationData', JSON.stringify(education.filter(e => e.degree)));
      data.append('resume', resume);
      await careersAPI.apply(data);
      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F5F7FA' }}>
      <div className="spinner-border text-primary" style={{ width: '48px', height: '48px' }}></div>
    </div>
  );
  if (!job) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <h3>Job not found</h3>
      <Link to="/careers/jobs" style={{ color: '#003366' }}>← View all positions</Link>
    </div>
  );

  return (
    <div style={S.page}>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
      <PageHeader title={`Apply — ${job.title}`} bgClass="career-bg" />
      <div style={S.body}>
        <div style={S.wrap}>
          <button style={S.backBtn} onClick={() => navigate(`/careers/jobs/${jobId}`)}>
            <HiArrowLeft size={16} /> Back to Job Description
          </button>

          <div style={S.card}>
            {/* Card Header */}
            <div style={S.cardHead}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '6px' }}>
                <img src="/img/logos/logo-white.svg" alt="Solvency Inc." style={{ width: '40px', height: '40px', objectFit: 'contain', display: 'block', flexShrink: 0, background: 'transparent' }} />
                <div>
                  <h1 style={S.jobTitle}>{job.title}</h1>
                  <p style={{ ...S.jobMeta, marginTop: '4px', marginBottom: 0 }}>{job.department} • {job.location} • {job.employmentType}</p>
                </div>
              </div>

              {/* Step Progress */}
              <div style={S.progressWrap}>
                <div style={S.progressLabel}>
                  {STEPS.map((s, i) => (
                    <span key={i} style={S.progressStep(step >= i + 1)}>{i + 1}. {s}</span>
                  ))}
                </div>
                <div style={S.progressTrack}>
                  {STEPS.map((_, i) => <div key={i} style={S.progressBar(step > i)} />)}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '12px', marginTop: '8px', marginBottom: 0 }}>
                  Step {step} of {STEPS.length}
                </p>
              </div>
            </div>

            {/* Card Body */}
            <div style={S.cardBody}>
              {success ? (
                <div style={S.successWrap}>
                  <HiCheckCircle style={S.checkIcon} />
                  <h2 style={S.successTitle}>Application Submitted!</h2>
                  <p style={S.successText}>
                    Thank you for applying to <strong>{job.title}</strong>. Our recruiting team will review your application and reach out shortly.
                  </p>
                  <Link to="/careers/jobs" style={{ display: 'inline-block', background: 'linear-gradient(135deg, #003366, #00509E)', color: '#fff', padding: '13px 36px', borderRadius: '8px', fontWeight: 700, textDecoration: 'none' }}>
                    View More Positions
                  </Link>
                </div>
              ) : (
                <>
                  {/* ── STEP 1: CONTACT ── */}
                  {step === 1 && (
                    <div>
                      <h2 style={S.sectionTitle}>Contact Information</h2>
                      <div style={{ ...S.grid2, marginBottom: '20px' }}>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Title</label>
                          <select style={S.select} value={formData.title} onChange={e => fd('title', e.target.value)}>
                            <option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option><option>Prefer not to say</option>
                          </select>
                        </div>
                        <div />
                        <div style={S.fieldWrap}>
                          <label style={S.label}>First Name <span style={{ color: '#E53E3E' }}>*</span></label>
                          <input style={S.input} placeholder="John" value={formData.firstName} onChange={e => fd('firstName', e.target.value)} />
                        </div>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Last Name <span style={{ color: '#E53E3E' }}>*</span></label>
                          <input style={S.input} placeholder="Smith" value={formData.lastName} onChange={e => fd('lastName', e.target.value)} />
                        </div>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Email Address <span style={{ color: '#E53E3E' }}>*</span></label>
                          <input style={S.input} type="email" placeholder="john@example.com" value={formData.email} onChange={e => fd('email', e.target.value)} />
                        </div>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Phone Number <span style={{ color: '#E53E3E' }}>*</span></label>
                          <input style={S.input} type="tel" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={e => fd('phone', e.target.value)} />
                        </div>
                      </div>

                      <h2 style={{ ...S.sectionTitle, marginTop: '32px' }}>Address</h2>
                      <div style={S.grid1}>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Street Address</label>
                          <input style={S.input} placeholder="123 Main Street" value={formData.address} onChange={e => fd('address', e.target.value)} />
                        </div>
                      </div>
                      <div style={{ ...S.grid2, marginTop: '20px' }}>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>City</label>
                          <input style={S.input} placeholder="New York" value={formData.city} onChange={e => fd('city', e.target.value)} />
                        </div>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>State / Province</label>
                          <input style={S.input} placeholder="NY" value={formData.state} onChange={e => fd('state', e.target.value)} />
                        </div>
                        <div style={S.fieldWrap}>
                          <label style={S.label}>Postal Code</label>
                          <input style={S.input} placeholder="10001" value={formData.postalCode} onChange={e => fd('postalCode', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── STEP 2: EXPERIENCE & EDUCATION ── */}
                  {step === 2 && (
                    <div>
                      <h2 style={S.sectionTitle}>Work Experience</h2>
                      {experience.map((exp, i) => (
                        <div key={i} style={S.blockCard}>
                          {experience.length > 1 && (
                            <button style={S.removeBtn} onClick={() => setExperience(experience.filter((_, idx) => idx !== i))}>
                              <HiOutlineTrash size={14} />
                            </button>
                          )}
                          <div style={S.grid2}>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Employer Name <span style={{ color: '#E53E3E' }}>*</span></label>
                              <input style={S.input} placeholder="Google Inc." value={exp.employerName} onChange={e => { const n=[...experience]; n[i].employerName=e.target.value; setExperience(n); }} />
                            </div>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Job Title <span style={{ color: '#E53E3E' }}>*</span></label>
                              <input style={S.input} placeholder="Senior Engineer" value={exp.jobTitle} onChange={e => { const n=[...experience]; n[i].jobTitle=e.target.value; setExperience(n); }} />
                            </div>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Start Date (MM / YYYY)</label>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <input style={{ ...S.input, width: '70px' }} placeholder="MM" maxLength={2} value={exp.startMonth} onChange={e => { const n=[...experience]; n[i].startMonth=e.target.value; setExperience(n); }} />
                                <input style={S.input} placeholder="YYYY" maxLength={4} value={exp.startYear} onChange={e => { const n=[...experience]; n[i].startYear=e.target.value; setExperience(n); }} />
                              </div>
                            </div>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>End Date (MM / YYYY)</label>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <input style={{ ...S.input, width: '70px' }} placeholder="MM" maxLength={2} value={exp.endMonth} onChange={e => { const n=[...experience]; n[i].endMonth=e.target.value; setExperience(n); }} />
                                <input style={S.input} placeholder="YYYY / Present" value={exp.endYear} onChange={e => { const n=[...experience]; n[i].endYear=e.target.value; setExperience(n); }} />
                              </div>
                            </div>
                            <div style={{ ...S.fieldWrap, gridColumn: '1 / -1' }}>
                              <label style={S.label}>Key Achievements</label>
                              <textarea style={S.textarea} placeholder="Describe your key responsibilities and achievements..." value={exp.achievements} onChange={e => { const n=[...experience]; n[i].achievements=e.target.value; setExperience(n); }} />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button style={S.addBtn} onClick={() => setExperience([...experience, { employerName:'', jobTitle:'', startMonth:'', startYear:'', endMonth:'', endYear:'', achievements:'' }])}>
                        <HiOutlinePlus /> Add Another Role
                      </button>

                      <h2 style={{ ...S.sectionTitle, marginTop: '36px' }}>Education</h2>
                      {education.map((edu, i) => (
                        <div key={i} style={S.blockCard}>
                          {education.length > 1 && (
                            <button style={S.removeBtn} onClick={() => setEducation(education.filter((_, idx) => idx !== i))}>
                              <HiOutlineTrash size={14} />
                            </button>
                          )}
                          <div style={S.grid2}>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Degree / Qualification <span style={{ color: '#E53E3E' }}>*</span></label>
                              <input style={S.input} placeholder="B.S. Computer Science" value={edu.degree} onChange={e => { const n=[...education]; n[i].degree=e.target.value; setEducation(n); }} />
                            </div>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Institution</label>
                              <input style={S.input} placeholder="University of Texas" value={edu.institution} onChange={e => { const n=[...education]; n[i].institution=e.target.value; setEducation(n); }} />
                            </div>
                            <div style={S.fieldWrap}>
                              <label style={S.label}>Year Graduated</label>
                              <input style={S.input} placeholder="2020" maxLength={4} value={edu.yearGraduated} onChange={e => { const n=[...education]; n[i].yearGraduated=e.target.value; setEducation(n); }} />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button style={S.addBtn} onClick={() => setEducation([...education, { degree:'', institution:'', yearGraduated:'' }])}>
                        <HiOutlinePlus /> Add Another Degree
                      </button>
                    </div>
                  )}

                  {/* ── STEP 3: DOCUMENTS & COMPLIANCE ── */}
                  {step === 3 && (
                    <div>
                      <h2 style={S.sectionTitle}>Documents</h2>
                      <div style={{ ...S.fieldWrap, marginBottom: '24px' }}>
                        <label style={S.label}>Resume / CV (PDF, DOC, DOCX) <span style={{ color: '#E53E3E' }}>*</span></label>
                        <label htmlFor="resume-upload" style={S.fileBox}>
                          {resume ? (
                            <div>
                              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📄</div>
                              <p style={{ fontWeight: 700, color: '#003366', margin: 0 }}>{resume.name}</p>
                              <p style={{ color: '#888', fontSize: '13px', margin: '4px 0 0' }}>Click to change file</p>
                            </div>
                          ) : (
                            <div>
                              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📎</div>
                              <p style={{ fontWeight: 700, color: '#003366', margin: 0 }}>Click to upload your resume</p>
                              <p style={{ color: '#999', fontSize: '13px', marginTop: '4px' }}>PDF, DOC, DOCX — Max 5MB</p>
                            </div>
                          )}
                          <input id="resume-upload" type="file" accept=".pdf,.doc,.docx" onChange={e => setResume(e.target.files[0])} style={{ display: 'none' }} />
                        </label>
                      </div>

                      <div style={{ ...S.fieldWrap, marginBottom: '24px' }}>
                        <label style={S.label}>Cover Letter (Optional)</label>
                        <textarea style={{ ...S.textarea, minHeight: '120px' }} placeholder="Tell us why you're a great fit for this role..." value={formData.coverLetter} onChange={e => fd('coverLetter', e.target.value)} />
                      </div>

                      <h2 style={{ ...S.sectionTitle, marginTop: '32px' }}>Compliance Questions</h2>
                      <div style={S.grid1}>
                        {[
                          { label: 'Are you 18 years of age or older?', field: 'isOver18' },
                          { label: 'Are you legally authorized to work in the job location?', field: 'authorizedToWork' },
                          { label: 'Will you require visa sponsorship now or in the future?', field: 'sponsorshipRequired' },
                        ].map(({ label, field }) => (
                          <div key={field} style={{ ...S.fieldWrap }}>
                            <label style={S.label}>{label} <span style={{ color: '#E53E3E' }}>*</span></label>
                            <select style={S.select} value={formData[field]} onChange={e => fd(field, e.target.value)}>
                              <option value="true">Yes</option>
                              <option value="false">No</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── STEP 4: REVIEW ── */}
                  {step === 4 && (
                    <div>
                      <h2 style={S.sectionTitle}>Review Your Application</h2>
                      <div style={S.reviewSection}>
                        <p style={S.reviewHead}>Contact</p>
                        {[['Name', `${formData.title} ${formData.firstName} ${formData.lastName}`], ['Email', formData.email], ['Phone', formData.phone], ['Address', `${formData.address}, ${formData.city}, ${formData.state} ${formData.postalCode}`]].map(([l, v]) => (
                          <div key={l} style={S.reviewRow}><span style={S.reviewLabel}>{l}</span><span style={S.reviewValue}>{v || '—'}</span></div>
                        ))}
                      </div>
                      <div style={S.reviewSection}>
                        <p style={S.reviewHead}>Experience</p>
                        {experience.filter(e => e.employerName).map((e, i) => (
                          <div key={i} style={S.reviewRow}><span style={S.reviewLabel}>{e.jobTitle}</span><span style={S.reviewValue}>{e.employerName}</span></div>
                        ))}
                        {!experience.some(e => e.employerName) && <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>None provided</p>}
                      </div>
                      <div style={S.reviewSection}>
                        <p style={S.reviewHead}>Education</p>
                        {education.filter(e => e.degree).map((e, i) => (
                          <div key={i} style={S.reviewRow}><span style={S.reviewLabel}>{e.degree}</span><span style={S.reviewValue}>{e.institution} {e.yearGraduated && `(${e.yearGraduated})`}</span></div>
                        ))}
                      </div>
                      <div style={S.reviewSection}>
                        <p style={S.reviewHead}>Documents</p>
                        <div style={S.reviewRow}><span style={S.reviewLabel}>Resume</span><span style={{ ...S.reviewValue, color: resume ? '#16A34A' : '#DC2626' }}>{resume ? `✓ ${resume.name}` : 'Not attached'}</span></div>
                        <div style={{ ...S.reviewRow, borderBottom: 'none' }}><span style={S.reviewLabel}>Authorized to work</span><span style={S.reviewValue}>{formData.authorizedToWork === 'true' ? 'Yes' : 'No'}</span></div>
                      </div>
                      <p style={{ color: '#888', fontSize: '13px', lineHeight: 1.6 }}>
                        By submitting this application, you confirm that all information provided is accurate and complete.
                      </p>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div style={S.footer}>
                    {step > 1 ? (
                      <button style={S.btnSecondary} onClick={() => setStep(s => s - 1)}>← Back</button>
                    ) : (
                      <div />
                    )}
                    {step < 4 ? (
                      <button style={S.btnPrimary(false)} onClick={() => { if (validate()) setStep(s => s + 1); }}>
                        Continue →
                      </button>
                    ) : (
                      <button style={S.btnPrimary(submitting)} disabled={submitting} onClick={handleSubmit}>
                        {submitting ? 'Submitting...' : 'Submit Application'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
