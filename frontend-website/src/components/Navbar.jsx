import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { SERVICES } from "../data/companyInfo";

export default function Navbar({ embedded = false }) {
    const [megaOpen, setMegaOpen] = useState(false);

    const navLinkClass = ({ isActive }) =>
        `nav-item nav-link consult-nav-link${isActive ? ' active' : ''}`;

    const navContent = (
        <div className="container position-relative" onMouseLeave={() => setMegaOpen(false)}>
            <nav className="navbar navbar-dark navbar-expand-lg py-2">
                <Link to="/" className="navbar-brand d-inline-flex align-items-center gap-2 text-decoration-none">
                    <img
                        src="/img/logos/logo-white.svg"
                        alt="Solvency Inc."
                        style={{ width: '32px', height: '32px', objectFit: 'contain', display: 'block', background: 'transparent' }}
                    />
                    <span className="text-white fw-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '19px', letterSpacing: '-0.02em' }}>
                        Solvency Inc.
                    </span>
                </Link>
                <button type="button" className="navbar-toggler me-0 border-0 shadow-none" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse bg-transparent" id="navbarCollapse">
                    <div className="navbar-nav ms-auto mx-xl-auto p-0 gap-lg-1 align-items-lg-center">
                        <NavLink to="/" end className={navLinkClass}>Home</NavLink>
                        <div
                            className="nav-item position-relative d-none d-lg-block"
                            onMouseEnter={() => setMegaOpen(true)}
                        >
                            <NavLink
                                to="/services"
                                className={navLinkClass}
                                onClick={() => setMegaOpen(false)}
                            >
                                Capabilities <i className="fas fa-chevron-down ms-1" style={{ fontSize: '10px', opacity: 0.75 }}></i>
                            </NavLink>
                        </div>
                        <NavLink to="/services" className="nav-item nav-link consult-nav-link d-lg-none">Capabilities</NavLink>
                        <NavLink to="/products" className={navLinkClass}>Data &amp; AI</NavLink>
                        <NavLink to="/about" className={navLinkClass}>About Firm</NavLink>
                        <NavLink to="/careers" className={navLinkClass}>Careers</NavLink>
                        <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
                    </div>
                    <ul className="navbar-nav ms-auto p-0">
                        <li className="nav-item">
                            <a
                                href={import.meta.env.VITE_PORTAL_URL || (import.meta.env.PROD ? "/portal/login" : "http://localhost:5173/login")}
                                target="_blank"
                                rel="noreferrer"
                                className="nav-link portal-cta-pill px-3 py-2 rounded-pill"
                            >
                                Portal Sign In →
                            </a>
                        </li>
                    </ul>
                </div>
            </nav>

            {/* Desktop Korn Ferry Style Capabilities Drawer */}
            {megaOpen && (
                <div
                    className="kf-mega-drawer d-none d-lg-block"
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                >
                    <div className="row g-3 align-items-stretch">
                        <div className="col-lg-8">
                            <div className="text-uppercase fw-bold mb-2" style={{ fontSize: '11px', letterSpacing: '0.12em', color: '#64748b' }}>
                                Consulting &amp; Engineering Practices
                            </div>
                            <div className="row g-2">
                                {SERVICES.map((svc) => (
                                    <div key={svc.code} className="col-md-6">
                                        <Link
                                            to={svc.to || '/services'}
                                            className="kf-mega-item"
                                            onClick={() => setMegaOpen(false)}
                                        >
                                            <span className="kf-mega-num">{svc.code}</span>
                                            <div>
                                                <div className="fw-bold text-dark" style={{ fontSize: '13.5px' }}>{svc.title}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>{svc.tag}</div>
                                            </div>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="kf-mega-spotlight h-100 d-flex flex-column justify-content-between">
                                <div>
                                    <span style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#fbbf24' }}>
                                        Featured Platform
                                    </span>
                                    <h6 className="text-white fw-bold mt-2 mb-2" style={{ fontSize: '16px' }}>
                                        AWS &amp; Snowflake ML Data Platform
                                    </h6>
                                    <p className="mb-3" style={{ fontSize: '12.5px', color: 'rgba(226, 232, 240, 0.8)', lineHeight: 1.55 }}>
                                        End-to-end OEM data ingestion and predictive intelligence pipeline with S3, SQS, Snowpipes &amp; Snowpark.
                                    </p>
                                </div>
                                <Link
                                    to="/products"
                                    className="text-white fw-semibold text-decoration-none"
                                    style={{ fontSize: '13px' }}
                                    onClick={() => setMegaOpen(false)}
                                >
                                    Explore Platform →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    if (embedded) {
        return <div className="container-fluid px-0">{navContent}</div>;
    }

    return <div className="container-fluid bg-nav sticky-top">{navContent}</div>;
}
