import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { CAREER_SPECIALTIES } from '../data/companyInfo';

export default function Careers() {
    return (
        <>
            <PageHeader
                eyebrow="Talent & Culture"
                title="Careers at Solvency Inc."
                subtitle="Work with Fortune 250 engineering clients on cloud, full-stack, and enterprise data systems."
                bgClass="career-bg"
            />

            <section className="section-band bg-white">
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-6">
                            <span className="section-eyebrow">Join Our Practice</span>
                            <h2 className="section-heading mb-3">Shape the Next Era of Enterprise Engineering</h2>
                            <p className="section-lead mb-4">
                                At Solvency Inc, engineers, analysts, and technology consultants accelerate real business transformation. Explore active openings across software engineering, analytics, and cloud modernization.
                            </p>
                            <Link to="/careers/jobs" className="consult-btn-primary">
                                Browse Open Positions →
                            </Link>
                        </div>
                        <div className="col-lg-6">
                            <div className="media-stack-dual">
                                <img src="img/careers1.jpg" className="media-stack-primary" alt="Solvency consulting team" />
                                <img src="img/careers2.jpg" className="media-stack-secondary" alt="Software engineering culture" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section-band" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-6">
                            <img src="img/careers5.jpg" alt="Professional opportunities" className="img-fluid rounded-4 shadow-sm w-100" style={{ aspectRatio: '4 / 3', objectFit: 'cover', objectPosition: 'center 20%' }} />
                        </div>
                        <div className="col-lg-6">
                            <span className="section-eyebrow">Practice Disciplines</span>
                            <h2 className="section-heading mb-2">Core Engineering Specialties</h2>
                            <p className="section-lead mb-4">
                                With Fortune 100/250+ enterprise engagements, every assignment builds lasting technical leadership and domain depth.
                            </p>
                            <div className="row g-2 mb-4">
                                {CAREER_SPECIALTIES.map((role) => (
                                    <div key={role} className="col-sm-6">
                                        <div className="p-2 px-3 rounded-3 bg-white border d-flex align-items-center gap-2" style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>
                                            <i className="fa fa-check text-primary"></i>
                                            <span>{role}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/careers/jobs" className="consult-btn-outline-dark">
                                View Live Openings →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
