import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ContactSection from '../components/ContactSection';
import DataPipelineGraphic from '../components/DataPipelineGraphic';
import CapabilityVisual from '../components/CapabilityVisual';
import { careersAPI } from '../services/api';
import {
    CLIENT_LOGOS,
    HERO_PILLARS,
    SERVICES,
    INDUSTRIES,
    ADDITIONAL_VERTICALS,
    BRANCHES
} from '../data/companyInfo';

export default function Home() {
    const [activePillarIdx, setActivePillarIdx] = useState(0);
    const [activeServiceIdx, setActiveServiceIdx] = useState(0);
    const [activeStageIdx, setActiveStageIdx] = useState(0);
    const [openJobs, setOpenJobs] = useState([]);

    useEffect(() => {
        let active = true;
        careersAPI.getPublicJobs()
            .then((res) => {
                if (active && Array.isArray(res.data)) {
                    setOpenJobs(res.data.slice(0, 3));
                }
            })
            .catch(() => {});
        return () => { active = false; };
    }, []);

    const pillar = HERO_PILLARS[activePillarIdx];
    const activeService = SERVICES[activeServiceIdx];

    return (
        <>
            <Navbar />

            {/* 1. Interactive Executive Hero with Dynamic Vector Mesh */}
            <section className="consult-hero">
                <div className="consult-hero-grid-bg" />
                <svg className="kf-hero-mesh" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <path d="M -40 520 Q 380 280 760 440 T 1480 180" fill="none" stroke="rgba(96, 165, 250, 0.25)" strokeWidth="1.5" className="kf-flow-line" />
                    <path d="M 120 690 Q 520 420 960 510 T 1460 320" fill="none" stroke="rgba(251, 191, 36, 0.18)" strokeWidth="1.2" className="kf-flow-line" />
                    <circle cx="760" cy="440" r="4" fill="#60a5fa" />
                    <circle cx="960" cy="510" r="3.5" fill="#fbbf24" />
                    <circle cx="1180" cy="270" r="95" fill="none" stroke="rgba(59, 130, 246, 0.12)" strokeWidth="1" strokeDasharray="4 6" />
                </svg>

                <div className="container position-relative" style={{ zIndex: 2 }}>
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-6">
                            <div className="kf-pillar-tabs" role="tablist" aria-label="Core pillars">
                                {HERO_PILLARS.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={activePillarIdx === idx}
                                        className={`kf-pillar-btn ${activePillarIdx === idx ? 'active' : ''}`}
                                        onClick={() => setActivePillarIdx(idx)}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>

                            <div className="consult-hero-kicker">
                                {pillar.kicker}
                            </div>

                            <h1 className="consult-hero-title">
                                {activePillarIdx === 0 && (
                                    <>Where enterprise strategy meets <span className="kf-serif">human</span> &amp; technical capability.</>
                                )}
                                {activePillarIdx === 1 && (
                                    <>Turning enterprise data estates into <span className="kf-serif">predictive</span> intelligence.</>
                                )}
                                {activePillarIdx === 2 && (
                                    <>People-first engineering built for <span className="kf-serif">Fortune 250+</span> velocity.</>
                                )}
                            </h1>

                            <p className="consult-hero-lead">
                                {pillar.headline} Solvency Inc puts skilled engineers and transparent client partnerships ahead of legacy consulting overhead.
                            </p>

                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <Link to="/services" className="consult-btn-primary">
                                    Explore Capabilities <span>→</span>
                                </Link>
                                <Link to="/careers/jobs" className="consult-btn-ghost">
                                    Open Roles {openJobs.length > 0 ? `(${openJobs.length})` : ''}
                                </Link>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="hero-visual-card" key={pillar.id}>
                                <img
                                    src={pillar.image}
                                    alt={pillar.captionTitle}
                                    style={{ objectPosition: pillar.imagePos || 'center 20%' }}
                                />
                                <div className="hero-visual-caption">
                                    <div className="text-white fw-bold" style={{ fontSize: '15.5px' }}>{pillar.captionTitle}</div>
                                    <div style={{ fontSize: '13px', color: 'rgba(203, 213, 225, 0.85)', marginTop: '2px' }}>{pillar.captionSub}</div>
                                </div>
                                <div className="hero-metrics-bar">
                                    <div className="hero-metric-cell">
                                        <div className="hero-metric-val">Fortune 250+</div>
                                        <div className="hero-metric-lbl">Enterprise Clients</div>
                                    </div>
                                    <div className="hero-metric-cell">
                                        <div className="hero-metric-val">US &amp; India</div>
                                        <div className="hero-metric-lbl">3 Global Offices</div>
                                    </div>
                                    <div className="hero-metric-cell">
                                        <div className="hero-metric-val">E-Verified</div>
                                        <div className="hero-metric-lbl">U.S. Compliance</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Enterprise Ecosystem Marquee */}
            <section className="client-band" aria-label="Enterprise Client Ecosystem">
                <div className="container mb-2">
                    <div className="text-center" style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: '#64748b' }}>
                        Partnering Across Leading Enterprise Technology Landscapes
                    </div>
                </div>
                <div className="marquee-viewport">
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '90px', background: 'linear-gradient(to right, #ffffff, transparent)', zIndex: 2, pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '90px', background: 'linear-gradient(to left, #ffffff, transparent)', zIndex: 2, pointerEvents: 'none' }} />
                    <div className="marquee-track py-2">
                        {CLIENT_LOGOS.map((c, i) => (
                            <img key={`a-${i}`} src={`img/${c.file}`} alt={c.name} className="marquee-logo" loading="lazy" />
                        ))}
                        {CLIENT_LOGOS.map((c, i) => (
                            <img key={`b-${i}`} src={`img/${c.file}`} alt="" className="marquee-logo" loading="lazy" aria-hidden="true" />
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Interactive Capabilities Explorer with Dynamic SVG Visuals */}
            <section className="section-band" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                        <div>
                            <span className="section-eyebrow">What We Solve</span>
                            <h2 className="section-heading mb-0">
                                Advisory, engineering &amp; <span className="kf-serif" style={{ color: '#1b3df5' }}>talent</span> capabilities
                            </h2>
                        </div>
                        <Link to="/services" className="consult-btn-outline-dark">
                            Full Practice Directory →
                        </Link>
                    </div>

                    <div className="row g-4 align-items-stretch">
                        <div className="col-lg-5">
                            <div className="kf-practice-list" role="tablist" aria-label="Consulting practices">
                                {SERVICES.map((svc, idx) => (
                                    <button
                                        key={svc.code}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeServiceIdx === idx}
                                        className={`kf-practice-item ${activeServiceIdx === idx ? 'active' : ''}`}
                                        onClick={() => setActiveServiceIdx(idx)}
                                        onMouseEnter={() => setActiveServiceIdx(idx)}
                                    >
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="kf-practice-code">{svc.code}</span>
                                            <div>
                                                <div className="fw-bold" style={{ fontSize: '15px', color: '#0f172a' }}>{svc.title}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{svc.tag}</div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: '16px', color: activeServiceIdx === idx ? '#1b3df5' : '#94a3b8' }}>→</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="col-lg-7">
                            <div className="kf-practice-panel kf-panel-animate justify-content-between" key={activeService.code}>
                                <div>
                                    <div className="row g-4 align-items-center mb-3">
                                        <div className="col-md-5">
                                            <div className="kf-practice-media">
                                                <img
                                                    src={activeService.image}
                                                    alt={activeService.title}
                                                    style={{
                                                        objectFit: activeService.imageFit || 'cover',
                                                        objectPosition: activeService.imagePos || 'center 20%',
                                                        background: activeService.imageFit === 'contain' ? '#ffffff' : undefined,
                                                        padding: activeService.imageFit === 'contain' ? '10px' : 0
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div className="col-md-7">
                                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                                                <span style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1b3df5' }}>
                                                    Practice {activeService.code} · {activeService.tag}
                                                </span>
                                                <CapabilityVisual code={activeService.code} />
                                            </div>
                                            <h3 className="fw-bold mb-2" style={{ fontSize: '23px', color: '#0f172a' }}>{activeService.title}</h3>
                                            <p className="text-secondary mb-0" style={{ fontSize: '14.5px', lineHeight: 1.65 }}>
                                                {activeService.details}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="row g-2 mb-3 pt-2">
                                        {activeService.highlights.map((bullet) => (
                                            <div key={bullet} className="col-md-6">
                                                <div className="d-flex align-items-center gap-2" style={{ fontSize: '13.5px', fontWeight: 600, color: '#1e293b' }}>
                                                    <i className="fa fa-check-circle text-primary"></i>
                                                    <span>{bullet}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="d-flex align-items-center gap-3 pt-3 border-top">
                                    <Link to={activeService.to || '/services'} className="consult-btn-primary" style={{ padding: '10px 22px', fontSize: '13.5px' }}>
                                        {activeService.to === '/products' ? 'Explore Platform Blueprint →' : 'View Practice Scope →'}
                                    </Link>
                                    <Link to="/contact" className="consult-btn-outline-dark" style={{ padding: '10px 20px', fontSize: '13.5px' }}>
                                        Consult With Us
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Interactive Technology Spotlight: Live Animated AWS & Snowflake Diagram */}
            <section className="section-band-dark">
                <div className="container">
                    <div className="row g-4 align-items-end mb-4">
                        <div className="col-lg-8">
                            <span className="section-eyebrow">Technology Spotlight</span>
                            <h2 className="section-heading mb-2">
                                Snowflake &amp; AWS <span className="kf-serif">AI / ML</span> Data Platform
                            </h2>
                            <p className="mb-0" style={{ color: 'rgba(226, 232, 240, 0.85)', fontSize: '15px', lineHeight: 1.65, maxWidth: '680px' }}>
                                Click any stage below to trace Solvency's OEM data pipeline from S3 ingestion and SQS event triggers to Snowpipe governance and Snowpark ML inference—or switch directly to the architectural blueprint diagram.
                            </p>
                        </div>
                        <div className="col-lg-4 text-lg-end">
                            <Link to="/products" className="consult-btn-primary">
                                Full Platform Deep Dive →
                            </Link>
                        </div>
                    </div>

                    <DataPipelineGraphic activeStageIdx={activeStageIdx} onSelectStage={setActiveStageIdx} />
                </div>
            </section>

            {/* 5. Industries & Cross-Sector Depth */}
            <section className="section-band bg-white" id="industries">
                <div className="container">
                    <div className="row align-items-end g-3 mb-4">
                        <div className="col-lg-7">
                            <span className="section-eyebrow">Sector Expertise</span>
                            <h2 className="section-heading mb-0">
                                Specialized delivery across <span className="kf-serif" style={{ color: '#1b3df5' }}>critical</span> industries
                            </h2>
                        </div>
                        <div className="col-lg-5 text-lg-end">
                            <Link to="/about" className="consult-btn-outline-dark">
                                About the Firm &amp; Values →
                            </Link>
                        </div>
                    </div>

                    <div className="row g-4 mb-4">
                        {INDUSTRIES.map((ind) => (
                            <div key={ind.label} className="col-md-6 col-lg-4">
                                <div className="industry-tile">
                                    <img src={ind.img} alt={ind.label} />
                                    <div className="industry-overlay">
                                        <h4>{ind.label}</h4>
                                        <p>{ind.sub}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-3 px-4 rounded-4 d-flex align-items-center justify-content-between flex-wrap gap-2" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#475569' }}>
                            Additional Consulting Verticals:
                        </span>
                        <div className="d-flex flex-wrap gap-2">
                            {ADDITIONAL_VERTICALS.map((v) => (
                                <span key={v} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '4px 12px', fontSize: '12.5px', fontWeight: 600, color: '#0f172a' }}>
                                    {v}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Live Talent Acquisition & Open Roles Spotlight */}
            <section className="section-band" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                <div className="container">
                    <div className="row g-4 align-items-center mb-4">
                        <div className="col-lg-8">
                            <span className="section-eyebrow">Careers &amp; Talent Acquisition</span>
                            <h2 className="section-heading mb-2">
                                Build your next chapter with Solvency Inc.
                            </h2>
                            <p className="section-lead mb-0">
                                As an <strong>E-Verified U.S. Employer</strong>, we place top engineers, SAP specialists, cloud architects, and analysts on impactful enterprise teams.
                            </p>
                        </div>
                        <div className="col-lg-4 d-flex justify-content-lg-end align-items-center gap-3">
                            <img src="img/everify.png" alt="U.S. E-Verify Certified" style={{ height: '54px', objectFit: 'contain' }} />
                            <Link to="/careers/jobs" className="consult-btn-primary" style={{ padding: '11px 22px', fontSize: '13.5px' }}>
                                View All Openings →
                            </Link>
                        </div>
                    </div>

                    {openJobs.length > 0 && (
                        <div className="row g-4">
                            {openJobs.map((job) => (
                                <div key={job._id} className="col-md-4">
                                    <Link to={`/careers/${job._id}/apply`} className="kf-role-card">
                                        <div>
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span style={{ fontSize: '11.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1b3df5' }}>
                                                    {job.department}
                                                </span>
                                                <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#475569', background: '#f1f5f9', padding: '2px 9px', borderRadius: '999px' }}>
                                                    {job.employmentType}
                                                </span>
                                            </div>
                                            <h5 className="fw-bold text-dark mb-2" style={{ fontSize: '17.5px' }}>{job.title}</h5>
                                            <p className="text-secondary mb-3" style={{ fontSize: '13.5px', lineHeight: 1.55 }}>
                                                {job.description?.slice(0, 115)}{job.description?.length > 115 ? '…' : ''}
                                            </p>
                                        </div>
                                        <div className="d-flex justify-content-between align-items-center pt-3 border-top" style={{ fontSize: '13px', fontWeight: 600 }}>
                                            <span className="text-muted"><i className="fa fa-map-marker-alt me-1"></i>{job.location}</span>
                                            <span style={{ color: '#1b3df5' }}>Apply Now →</span>
                                        </div>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* 7. Global Delivery Offices */}
            <section className="section-band bg-white">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                        <div>
                            <span className="section-eyebrow">Global Presence</span>
                            <h2 className="section-heading mb-0">Global Delivery Offices</h2>
                        </div>
                        <Link to="/contact" className="consult-btn-outline-dark">
                            Connect With an Office →
                        </Link>
                    </div>

                    <div className="row g-4">
                        {BRANCHES.map((branch) => (
                            <div key={branch.city} className="col-md-6 col-lg-4 d-flex">
                                <div className="w-100 d-flex flex-column bg-white rounded-4 overflow-hidden shadow-sm border">
                                    <img src={branch.img} alt={branch.city} style={{ width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', objectPosition: 'center center', display: 'block' }} />
                                    <div className="p-4 flex-grow-1">
                                        <div style={{ fontSize: '11.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1b3df5', marginBottom: '4px' }}>
                                            {branch.region}
                                        </div>
                                        <h5 className="fw-bold mb-1" style={{ fontSize: '17px', color: '#0f172a' }}>{branch.city}</h5>
                                        <div style={{ color: '#475569', fontWeight: 600, fontSize: '13px', marginBottom: '8px' }}>{branch.email}</div>
                                        <p className="mb-0 text-secondary" style={{ fontSize: '13.5px', lineHeight: 1.55 }}>{branch.address}</p>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center px-4 py-2 text-white" style={{ background: '#041024', fontSize: '12.5px' }}>
                                        <a href={branch.phoneHref} className="text-white text-decoration-none">
                                            <i className="fas fa-phone me-2 text-warning"></i>{branch.phone}
                                        </a>
                                        {branch.fax && <span className="text-light opacity-75">{branch.fax}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 8. Contact Section */}
            <ContactSection />
        </>
    );
}
