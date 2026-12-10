import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { careersAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Footer from '../components/Footer';

export default function JobListings() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        loadJobs();
    }, []);

    const loadJobs = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await careersAPI.getPublicJobs();
            setJobs(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
            setError('Failed to load jobs. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleApplyClick = (job) => {
        navigate(`/careers/${job._id}/apply`);
    };

    // Get unique departments for filter tabs
    const departments = ['All', ...new Set(jobs.map(j => j.department).filter(Boolean))];
    const filtered = filter === 'All' ? jobs : jobs.filter(j => j.department === filter);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <PageHeader title="Open Positions" bgClass="career-bg" />

            {/* Main Content */}
            <div style={{ flex: 1, background: '#f8f9fa' }}>

                {/* Filter Tabs */}
                {!loading && !error && departments.length > 1 && (
                    <div style={{ background: '#fff', borderBottom: '1px solid #e8e8e8', padding: '0', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                        <div className="container">
                            <div className="d-flex gap-0 overflow-auto" style={{ whiteSpace: 'nowrap' }}>
                                {departments.map(dept => (
                                    <button
                                        key={dept}
                                        onClick={() => setFilter(dept)}
                                        style={{
                                            border: 'none',
                                            background: 'none',
                                            padding: '16px 24px',
                                            fontWeight: 600,
                                            fontSize: '14px',
                                            cursor: 'pointer',
                                            borderBottom: filter === dept ? '3px solid #F7931E' : '3px solid transparent',
                                            color: filter === dept ? '#F7931E' : '#666',
                                            transition: 'all 0.2s',
                                            whiteSpace: 'nowrap'
                                        }}>
                                        {dept}
                                        {dept !== 'All' && (
                                            <span style={{ marginLeft: '6px', background: filter === dept ? '#F7931E' : '#e8e8e8', color: filter === dept ? '#fff' : '#666', borderRadius: '10px', padding: '1px 7px', fontSize: '11px' }}>
                                                {jobs.filter(j => j.department === dept).length}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Jobs Content */}
                <div className="container py-5">
                    {loading ? (
                        <div className="text-center py-5" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="spinner-border text-primary mb-3" role="status" style={{ width: '48px', height: '48px' }}>
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p style={{ color: '#888', fontSize: '16px' }}>Fetching open positions...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-5" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="fa fa-exclamation-circle fa-3x text-danger mb-3"></i>
                            <h4 style={{ color: '#555' }}>Could not load positions</h4>
                            <p style={{ color: '#888' }}>{error}</p>
                            <button className="btn btn-primary mt-2 px-4" onClick={loadJobs}>Try Again</button>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-5" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="fa fa-briefcase fa-3x mb-3" style={{ color: '#ccc' }}></i>
                            <h4 style={{ color: '#555', fontWeight: 700 }}>No open positions right now</h4>
                            <p style={{ color: '#888', maxWidth: '400px' }}>We're always growing. Check back soon or send your CV directly to <a href="mailto:career@solvency.us" style={{ color: '#F7931E' }}>career@solvency.us</a></p>
                            <Link to="/careers" className="btn btn-outline-primary mt-3 px-4 rounded-pill">← Back to Careers</Link>
                        </div>
                    ) : (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>
                                    Showing <strong style={{ color: '#333' }}>{filtered.length}</strong> open {filtered.length === 1 ? 'position' : 'positions'}
                                    {filter !== 'All' && <> in <strong style={{ color: '#003366' }}>{filter}</strong></>}
                                </p>
                                <button onClick={loadJobs} style={{ background: 'none', border: 'none', color: '#F7931E', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                                    <i className="fa fa-sync me-1"></i> Refresh
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {filtered.map((job, index) => (
                                    <div
                                        key={job._id}
                                        className="wow fadeIn"
                                        data-wow-delay={`${0.05 * index}s`}
                                        onClick={() => handleApplyClick(job)}
                                        style={{
                                            background: '#fff',
                                            borderRadius: '14px',
                                            padding: '32px',
                                            boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
                                            border: '1px solid #f0f0f0',
                                            cursor: 'pointer',
                                            transition: 'transform 0.2s, box-shadow 0.2s',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,51,102,0.13)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.07)'; }}
                                    >
                                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                                            <div style={{ flex: 1, minWidth: '200px' }}>
                                                {/* Header row */}
                                                <div className="d-flex align-items-center gap-3 mb-2 flex-wrap">
                                                    <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'linear-gradient(135deg, #003366, #004d99)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                        <i className="fa fa-briefcase text-white" style={{ fontSize: '18px' }}></i>
                                                    </div>
                                                    <div>
                                                        <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1a1a2e', margin: 0 }}>{job.title}</h3>
                                                        <span style={{ fontSize: '13px', color: '#888' }}>Posted {new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                    </div>
                                                </div>

                                                {/* Tags */}
                                                <div className="d-flex flex-wrap gap-2 mt-3 mb-3">
                                                    {job.department && (
                                                        <span style={{ background: '#EEF2FF', color: '#3730a3', borderRadius: '20px', padding: '4px 14px', fontSize: '13px', fontWeight: 600 }}>
                                                            <i className="fa fa-layer-group me-1" style={{ fontSize: '11px' }}></i>{job.department}
                                                        </span>
                                                    )}
                                                    {job.location && (
                                                        <span style={{ background: '#F0FDF4', color: '#15803d', borderRadius: '20px', padding: '4px 14px', fontSize: '13px', fontWeight: 600 }}>
                                                            <i className="fa fa-map-marker-alt me-1" style={{ fontSize: '11px' }}></i>{job.location}
                                                        </span>
                                                    )}
                                                    {job.employmentType && (
                                                        <span style={{ background: '#FFF7ED', color: '#c2410c', borderRadius: '20px', padding: '4px 14px', fontSize: '13px', fontWeight: 600 }}>
                                                            <i className="fa fa-clock me-1" style={{ fontSize: '11px' }}></i>{job.employmentType}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Description */}
                                                {job.description && (
                                                    <p style={{ color: '#555', lineHeight: '1.7', fontSize: '15px', margin: '0 0 16px', maxWidth: '750px' }}>
                                                        {job.description}
                                                    </p>
                                                )}

                                                {/* Requirements */}
                                                {job.requirements && job.requirements.length > 0 && (
                                                    <div>
                                                        <p style={{ fontWeight: 700, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#999', marginBottom: '8px' }}>Key Requirements</p>
                                                        <div className="d-flex flex-wrap gap-2">
                                                            {job.requirements.slice(0, 5).map((req, i) => (
                                                                <span key={i} style={{ background: '#f8f9fa', border: '1px solid #e8e8e8', borderRadius: '6px', padding: '3px 10px', fontSize: '13px', color: '#444' }}>
                                                                    {req}
                                                                </span>
                                                            ))}
                                                            {job.requirements.length > 5 && (
                                                                <span style={{ background: '#f8f9fa', border: '1px solid #e8e8e8', borderRadius: '6px', padding: '3px 10px', fontSize: '13px', color: '#888' }}>
                                                                    +{job.requirements.length - 5} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Apply Button */}
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                                                <button
                                                    className="btn"
                                                    onClick={(e) => { e.stopPropagation(); handleApplyClick(job); }}
                                                    style={{
                                                        background: 'linear-gradient(135deg, #F7931E, #e07b0a)',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: '25px',
                                                        padding: '12px 30px',
                                                        fontWeight: 700,
                                                        fontSize: '14px',
                                                        whiteSpace: 'nowrap',
                                                        boxShadow: '0 4px 15px rgba(247,147,30,0.35)',
                                                        transition: 'all 0.2s'
                                                    }}
                                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                                                    onMouseLeave={e => e.currentTarget.style.transform = ''}
                                                >
                                                    Apply Now →
                                                </button>
                                                <span style={{ fontSize: '12px', color: '#bbb', textAlign: 'right' }}>Takes ~5 minutes</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Bottom CTA */}
                            <div className="text-center mt-5 pt-3">
                                <p style={{ color: '#888', fontSize: '15px' }}>Don't see the right fit?</p>
                                <a href="mailto:career@solvency.us" className="btn btn-outline-secondary rounded-pill px-5 py-2" style={{ borderColor: '#003366', color: '#003366', fontWeight: 600 }}>
                                    <i className="fa fa-envelope me-2"></i>Send us your CV
                                </a>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
}
