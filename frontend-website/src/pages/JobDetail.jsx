import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { careersAPI } from '../services/api';

export default function JobDetail() {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let mounted = true;
        window.scrollTo(0, 0);
        setLoading(true);
        setError(null);

        careersAPI
            .getPublicJob(jobId)
            .then((res) => {
                if (!mounted) return;
                setJob(res.data);
                if (res.data?.title) {
                    document.title = `${res.data.title} | Solvency Inc. Careers`;
                }
            })
            .catch(async (err) => {
                // Fallback to listing fetch in case an older dev server instance lacks /public/:id
                if (err?.response?.status === 404) {
                    if (mounted) setError('This job posting may have been closed or removed.');
                    return;
                }
                try {
                    const listRes = await careersAPI.getPublicJobs();
                    const found = (listRes.data || []).find((j) => j._id === jobId);
                    if (mounted) {
                        if (found) {
                            setJob(found);
                            document.title = `${found.title} | Solvency Inc. Careers`;
                        } else {
                            setError('Job posting not found.');
                        }
                    }
                } catch {
                    if (mounted) setError('Unable to load job details right now. Please try again.');
                }
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
            document.title = 'Solvency - IT Solutions';
        };
    }, [jobId]);

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            setCopied(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const postedDate = job?.createdAt
        ? new Date(job.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const reqCode = job?._id ? `REQ-${String(job._id).slice(-6).toUpperCase()}` : '';
    const descriptionParagraphs = String(job?.description || '')
        .split(/\n{2,}|\r\n\r\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    return (
        <div className="jd-page">
            <div className="no-print">
                <Navbar />
            </div>

            <main className="jd-main">
                <div className="container">
                    {loading ? (
                        <div className="jd-state-box">
                            <div className="spinner-border text-primary mb-3" role="status" style={{ width: '44px', height: '44px' }}>
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="text-muted mb-0">Loading job description...</p>
                        </div>
                    ) : error || !job ? (
                        <div className="jd-sheet text-center py-5 px-4">
                            <div className="mb-3 text-secondary">
                                <i className="fas fa-briefcase fa-3x"></i>
                            </div>
                            <h2 className="mb-2" style={{ color: '#021B40', fontWeight: 700 }}>
                                Position Not Available
                            </h2>
                            <p className="text-muted mb-4" style={{ maxWidth: '460px', margin: '0 auto' }}>
                                {error || 'This job posting is no longer active.'}
                            </p>
                            <Link to="/careers/jobs" className="apply-now-btn text-decoration-none">
                                <i className="fas fa-arrow-left" aria-hidden="true"></i>
                                <span>Browse All Open Positions</span>
                            </Link>
                        </div>
                    ) : (
                        <div className="jd-wrapper">
                            {/* Top navigation & screenshot/print utilities */}
                            <div className="jd-toolbar no-print">
                                <Link to="/careers/jobs" className="jd-back-link">
                                    <i className="fas fa-arrow-left me-2" aria-hidden="true"></i>
                                    Back to Open Positions
                                </Link>
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <button
                                        type="button"
                                        className="jd-util-btn"
                                        onClick={handleCopyLink}
                                        title="Copy direct link to this job description"
                                    >
                                        <i className={`fas ${copied ? 'fa-check text-success' : 'fa-link'} me-1`} aria-hidden="true"></i>
                                        {copied ? 'Link Copied' : 'Share'}
                                    </button>
                                    <button
                                        type="button"
                                        className="jd-util-btn"
                                        onClick={handlePrint}
                                        title="Print or Save Job Description as PDF"
                                    >
                                        <i className="fas fa-print me-1" aria-hidden="true"></i>
                                        Print / PDF
                                    </button>
                                </div>
                            </div>

                            {/* Isolated Single-Job Description Document Sheet */}
                            <article className="jd-sheet">
                                {/* Branded Solvency Company Header for Documentation Screenshots & Print */}
                                <div className="jd-brand-bar">
                                    <div className="d-flex align-items-center gap-3">
                                        <img
                                            src="/img/logos/logo.svg"
                                            alt="Solvency Inc."
                                            style={{ height: '32px', width: 'auto', objectFit: 'contain' }}
                                        />
                                        <div>
                                            <div className="jd-company-name">Solvency Inc.</div>
                                            <div className="jd-company-sub">IT Consulting &amp; Enterprise Solutions • E-Verified Employer</div>
                                        </div>
                                    </div>
                                    <div className="jd-req-meta">
                                        {reqCode && <span className="jd-req-id">{reqCode}</span>}
                                        {postedDate && <span className="jd-posted-date">Posted {postedDate}</span>}
                                    </div>
                                </div>

                                {/* Google-Careers Inspired Role Masthead */}
                                <header className="jd-header">
                                    <h1 className="jd-title">{job.title}</h1>

                                    <div className="jd-meta-row">
                                        <span className="jd-meta-item">
                                            <i className="fas fa-building" aria-hidden="true"></i>
                                            Solvency Inc.
                                        </span>
                                        {job.department && (
                                            <span className="jd-meta-item">
                                                <i className="fas fa-layer-group" aria-hidden="true"></i>
                                                {job.department}
                                            </span>
                                        )}
                                        {job.location && (
                                            <span className="jd-meta-item">
                                                <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                                                {job.location}
                                            </span>
                                        )}
                                        {job.employmentType && (
                                            <span className="jd-meta-item">
                                                <i className="fas fa-clock" aria-hidden="true"></i>
                                                {job.employmentType}
                                            </span>
                                        )}
                                    </div>

                                    <div className="jd-primary-actions no-print">
                                        <button
                                            type="button"
                                            className="apply-now-btn"
                                            onClick={() => navigate(`/careers/${job._id}/apply`)}
                                        >
                                            <span>Apply Now</span>
                                            <i className="fas fa-arrow-right" aria-hidden="true"></i>
                                        </button>
                                        <span className="jd-apply-note">
                                            Estimated application time: ~5 minutes
                                        </span>
                                    </div>
                                </header>

                                {/* Job Body Sections */}
                                <div className="jd-body">
                                    <section className="jd-section">
                                        <h2 className="jd-section-heading">About the job</h2>
                                        {descriptionParagraphs.length > 0 ? (
                                            descriptionParagraphs.map((para, idx) => (
                                                <p key={idx} className="jd-paragraph" style={{ whiteSpace: 'pre-line' }}>
                                                    {para}
                                                </p>
                                            ))
                                        ) : (
                                            <p className="jd-paragraph">
                                                Join Solvency Inc. as a {job.title} supporting enterprise engineering and consulting engagements.
                                            </p>
                                        )}
                                    </section>

                                    {job.requirements && job.requirements.length > 0 && (
                                        <section className="jd-section">
                                            <h2 className="jd-section-heading">Qualifications &amp; Requirements</h2>
                                            <ul className="jd-list">
                                                {job.requirements.map((req, idx) => (
                                                    <li key={idx}>{req}</li>
                                                ))}
                                            </ul>
                                        </section>
                                    )}

                                    <section className="jd-section jd-company-footer-box">
                                        <h2 className="jd-section-heading">About Solvency Inc.</h2>
                                        <p className="jd-paragraph mb-2">
                                            Solvency Inc. is a full-service Information Technology consulting and staffing organization serving Fortune 250+ enterprises across the United States and India. We specialize in Data &amp; AI Engineering, Cloud Infrastructure, Enterprise Applications, and Quality Assurance.
                                        </p>
                                        <p className="jd-eeo-note mb-0">
                                            Solvency Inc. is an E-Verify participating employer and an Equal Opportunity Employer. Headquarters: 44330 Mercure Cir, Ste 144, Sterling, VA 20166, USA • career@solvency.us • www.solvency.us
                                        </p>
                                    </section>
                                </div>

                                {/* Bottom Apply CTA (hidden in print) */}
                                <div className="jd-bottom-cta no-print">
                                    <div>
                                        <div className="fw-bold" style={{ color: '#021B40', fontSize: '1rem' }}>
                                            Interested in this role?
                                        </div>
                                        <div className="text-muted small">
                                            Submit your application and resume directly to Solvency Inc.
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center gap-3 flex-wrap">
                                        <Link to="/careers/jobs" className="jd-back-link mb-0">
                                            All Open Positions
                                        </Link>
                                        <button
                                            type="button"
                                            className="apply-now-btn"
                                            onClick={() => navigate(`/careers/${job._id}/apply`)}
                                        >
                                            <span>Apply Now</span>
                                            <i className="fas fa-arrow-right" aria-hidden="true"></i>
                                        </button>
                                    </div>
                                </div>
                            </article>
                        </div>
                    )}
                </div>
            </main>

            <div className="no-print">
                <Footer />
            </div>
        </div>
    );
}
