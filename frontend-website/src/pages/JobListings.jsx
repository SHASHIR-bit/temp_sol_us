import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { careersAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Footer from '../components/Footer';

export default function JobListings() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [locationFilter, setLocationFilter] = useState('All Locations');
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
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

    const handleViewJob = (job) => {
        navigate(`/careers/jobs/${job._id}`);
    };

    const handleApplyClick = (job) => {
        navigate(`/careers/${job._id}/apply`);
    };

    const departments = useMemo(
        () => ['All', ...new Set(jobs.map((j) => j.department).filter(Boolean))],
        [jobs]
    );

    const locations = useMemo(
        () => ['All Locations', ...new Set(jobs.map((j) => j.location).filter(Boolean))],
        [jobs]
    );

    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return jobs.filter((job) => {
            if (filter !== 'All' && job.department !== filter) return false;
            if (locationFilter !== 'All Locations' && job.location !== locationFilter) return false;
            if (!q) return true;
            const hay = `${job.title || ''} ${job.department || ''} ${job.location || ''} ${job.description || ''} ${(job.requirements || []).join(' ')}`.toLowerCase();
            return hay.includes(q);
        });
    }, [jobs, filter, locationFilter, searchQuery]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <PageHeader title="Open Positions" bgClass="career-bg" />

            <div style={{ flex: 1, background: '#f8fafc' }}>
                {/* Google-Careers Inspired Search & Department Bar */}
                {!loading && !error && jobs.length > 0 && (
                    <div className="jobs-filter-bar">
                        <div className="container">
                            <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-3 py-3 border-bottom">
                                <div className="position-relative flex-grow-1" style={{ maxWidth: '480px' }}>
                                    <i
                                        className="fas fa-search text-muted"
                                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px' }}
                                        aria-hidden="true"
                                    ></i>
                                    <input
                                        type="search"
                                        className="form-control ps-5"
                                        placeholder="Search jobs by title, skill, or department..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ borderRadius: '999px', borderColor: '#cbd5e1', fontSize: '14px', height: '42px' }}
                                    />
                                </div>

                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    {locations.length > 2 && (
                                        <select
                                            aria-label="Filter by location"
                                            className="form-select"
                                            value={locationFilter}
                                            onChange={(e) => setLocationFilter(e.target.value)}
                                            style={{ width: 'auto', minWidth: '175px', borderRadius: '999px', fontSize: '14px', height: '42px', borderColor: '#cbd5e1' }}
                                        >
                                            {locations.map((loc) => (
                                                <option key={loc} value={loc}>
                                                    {loc}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            </div>

                            {departments.length > 1 && (
                                <div className="d-flex gap-1 overflow-auto" style={{ whiteSpace: 'nowrap' }}>
                                    {departments.map((dept) => (
                                        <button
                                            key={dept}
                                            type="button"
                                            onClick={() => setFilter(dept)}
                                            style={{
                                                border: 'none',
                                                background: 'none',
                                                padding: '13px 18px',
                                                fontWeight: 600,
                                                fontSize: '14px',
                                                cursor: 'pointer',
                                                borderBottom: filter === dept ? '3px solid #F7931E' : '3px solid transparent',
                                                color: filter === dept ? '#021B40' : '#64748b',
                                                transition: 'all 0.2s',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {dept}
                                            {dept !== 'All' && (
                                                <span
                                                    style={{
                                                        marginLeft: '7px',
                                                        background: filter === dept ? '#F7931E' : '#e2e8f0',
                                                        color: filter === dept ? '#fff' : '#475569',
                                                        borderRadius: '10px',
                                                        padding: '1px 8px',
                                                        fontSize: '11px',
                                                    }}
                                                >
                                                    {jobs.filter((j) => j.department === dept).length}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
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
                            <p style={{ color: '#64748b', fontSize: '16px' }}>Fetching open positions...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-5" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="fa fa-exclamation-circle fa-3x text-danger mb-3"></i>
                            <h4 style={{ color: '#021B40' }}>Could not load positions</h4>
                            <p style={{ color: '#64748b' }}>{error}</p>
                            <button type="button" className="btn btn-primary mt-2 px-4 rounded-pill" onClick={loadJobs}>Try Again</button>
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="text-center py-5" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="fa fa-briefcase fa-3x mb-3" style={{ color: '#cbd5e1' }}></i>
                            <h4 style={{ color: '#021B40', fontWeight: 700 }}>No open positions right now</h4>
                            <p style={{ color: '#64748b', maxWidth: '400px' }}>
                                We're always growing. Check back soon or send your CV directly to <a href="mailto:career@solvency.us" style={{ color: '#F7931E' }}>career@solvency.us</a>
                            </p>
                            <Link to="/careers" className="btn btn-outline-primary mt-3 px-4 rounded-pill">← Back to Careers</Link>
                        </div>
                    ) : (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                                    Showing <strong style={{ color: '#021B40' }}>{filtered.length}</strong> open {filtered.length === 1 ? 'position' : 'positions'}
                                    {filter !== 'All' && <> in <strong style={{ color: '#021B40' }}>{filter}</strong></>}
                                    {locationFilter !== 'All Locations' && <> · <strong style={{ color: '#021B40' }}>{locationFilter}</strong></>}
                                    <span className="ms-2 text-muted">— Click any role to view full description</span>
                                </p>
                                <div className="d-flex align-items-center gap-3">
                                    {(searchQuery || filter !== 'All' || locationFilter !== 'All Locations') && (
                                        <button
                                            type="button"
                                            onClick={() => { setSearchQuery(''); setFilter('All'); setLocationFilter('All Locations'); }}
                                            style={{ background: 'none', border: 'none', color: '#1842b6', fontWeight: 600, cursor: 'pointer', fontSize: '13px', padding: 0 }}
                                        >
                                            Clear filters
                                        </button>
                                    )}
                                    <button type="button" onClick={loadJobs} style={{ background: 'none', border: 'none', color: '#F7931E', fontWeight: 600, cursor: 'pointer', fontSize: '13px', padding: 0 }}>
                                        <i className="fa fa-sync me-1"></i> Refresh
                                    </button>
                                </div>
                            </div>

                            {filtered.length === 0 ? (
                                <div className="bg-white rounded-3 p-5 text-center border">
                                    <p className="text-muted mb-3">No roles matched your current search criteria.</p>
                                    <button
                                        type="button"
                                        className="btn btn-outline-primary rounded-pill px-4"
                                        onClick={() => { setSearchQuery(''); setFilter('All'); setLocationFilter('All Locations'); }}
                                    >
                                        Reset Filters
                                    </button>
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-3">
                                    {filtered.map((job) => (
                                        <div
                                            key={job._id}
                                            className="job-list-card"
                                            role="link"
                                            tabIndex={0}
                                            onClick={() => handleViewJob(job)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleViewJob(job);
                                                }
                                            }}
                                        >
                                            <div className="d-flex justify-content-between align-items-start align-items-md-center flex-column flex-md-row gap-3">
                                                <div style={{ flex: 1, minWidth: '220px' }}>
                                                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                                        <h3 className="job-list-title mb-0">{job.title}</h3>
                                                    </div>

                                                    <div className="d-flex flex-wrap align-items-center gap-3 mt-2 mb-2 text-muted small">
                                                        <span>
                                                            <i className="fas fa-building me-1 text-primary" aria-hidden="true"></i>
                                                            Solvency Inc.
                                                        </span>
                                                        {job.department && (
                                                            <span>
                                                                <i className="fas fa-layer-group me-1 text-primary" aria-hidden="true"></i>
                                                                {job.department}
                                                            </span>
                                                        )}
                                                        {job.location && (
                                                            <span>
                                                                <i className="fas fa-map-marker-alt me-1 text-success" aria-hidden="true"></i>
                                                                {job.location}
                                                            </span>
                                                        )}
                                                        {job.employmentType && (
                                                            <span>
                                                                <i className="fas fa-clock me-1 text-secondary" aria-hidden="true"></i>
                                                                {job.employmentType}
                                                            </span>
                                                        )}
                                                        <span>
                                                            <i className="far fa-calendar-alt me-1" aria-hidden="true"></i>
                                                            Posted {new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </span>
                                                    </div>

                                                    {job.description && (
                                                        <p className="job-desc-clamp mb-0">
                                                            {job.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                                    <Link
                                                        to={`/careers/jobs/${job._id}`}
                                                        className="job-learn-btn text-decoration-none"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        Learn more
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="apply-now-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleApplyClick(job);
                                                        }}
                                                    >
                                                        <span>Apply Now</span>
                                                        <i className="fas fa-arrow-right" aria-hidden="true"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Bottom CTA */}
                            <div className="text-center mt-5 pt-3">
                                <p style={{ color: '#64748b', fontSize: '15px' }}>Don't see the right fit?</p>
                                <a href="mailto:career@solvency.us" className="btn btn-outline-secondary rounded-pill px-5 py-2" style={{ borderColor: '#021B40', color: '#021B40', fontWeight: 600 }}>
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
