import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="container-fluid footer">
            <div className="container pt-5 pb-4">
                <div className="row g-4 justify-content-between">
                    <div className="col-lg-4 col-md-6">
                        <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none">
                            <img src="/img/logos/logo-white.svg" alt="Solvency Inc." style={{ width: '34px', height: '34px', objectFit: 'contain', display: 'block', flexShrink: 0, background: 'transparent' }} />
                            <span className="text-white fw-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '21px', letterSpacing: '-0.02em' }}>
                                Solvency Inc.
                            </span>
                        </Link>
                        <p className="mt-3 mb-3" style={{ color: 'rgba(203, 213, 225, 0.78)', fontSize: '14px', lineHeight: 1.65, maxWidth: '320px' }}>
                            People-centric IT consulting, cloud data engineering, and Fortune 250+ enterprise staffing across North America and India.
                        </p>
                        <div className="d-flex align-items-center gap-2">
                            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="btn-light btn btn-square rounded-circle" aria-label="LinkedIn">
                                <i className="fab fa-linkedin-in text-primary"></i>
                            </a>
                        </div>
                    </div>

                    <div className="col-lg-3 col-md-6">
                        <div className="text-uppercase fw-bold mb-3" style={{ fontSize: '11.5px', letterSpacing: '0.12em', color: '#fbbf24' }}>Firm &amp; Practice</div>
                        <div className="d-flex flex-column gap-2" style={{ fontSize: '14px' }}>
                            <Link to="/about" className="text-light text-decoration-none">About the Firm</Link>
                            <Link to="/services" className="text-light text-decoration-none">Capabilities &amp; Services</Link>
                            <Link to="/products" className="text-light text-decoration-none">Snowflake Data &amp; AI Platform</Link>
                            <Link to="/careers" className="text-light text-decoration-none">Careers &amp; Openings</Link>
                            <Link to="/contact" className="text-light text-decoration-none">Contact Us</Link>
                        </div>
                    </div>

                    <div className="col-lg-4 col-md-12">
                        <div className="text-uppercase fw-bold mb-3" style={{ fontSize: '11.5px', letterSpacing: '0.12em', color: '#fbbf24' }}>Global Offices</div>
                        <div className="d-flex flex-column gap-2" style={{ fontSize: '13.5px', color: 'rgba(226, 232, 240, 0.85)' }}>
                            <a href="https://maps.app.goo.gl/C7zyko2EVNzLsrRd8" target="_blank" rel="noreferrer" className="text-light text-decoration-none">
                                <i className="fas fa-map-marker-alt text-warning me-2"></i>44330 Mercure Cir, Ste 144, Sterling, VA 20166
                            </a>
                            <a href="tel:+12029824237" className="text-light text-decoration-none">
                                <i className="fas fa-phone-alt text-warning me-2"></i>+1 2029824237
                            </a>
                            <a href="mailto:info@solvency.us" className="text-light text-decoration-none">
                                <i className="fas fa-envelope text-warning me-2"></i>info@solvency.us
                            </a>
                        </div>
                    </div>
                </div>
                <hr className="mt-4 mb-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2" style={{ fontSize: '12.5px', color: 'rgba(148, 163, 184, 0.85)' }}>
                    <span>© {new Date().getFullYear()} Solvency Inc. All rights reserved.</span>
                    <span>E-Verified U.S. Employer · Sterling, VA · Hyderabad · Khammam</span>
                </div>
            </div>
        </footer>
    );
}
