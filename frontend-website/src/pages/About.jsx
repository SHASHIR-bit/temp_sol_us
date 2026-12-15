import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { VALUES, BRANCHES } from '../data/companyInfo';

export default function About() {
    return (
        <>
            <PageHeader
                eyebrow="Our Firm"
                title="About Solvency Inc."
                subtitle="People-first IT consulting, cloud engineering, and enterprise staffing built for Fortune 250+ impact."
                bgClass="about-bg"
            />

            {/* Who We Are */}
            <section className="section-band bg-white">
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-6">
                            <span className="section-eyebrow">Who We Are</span>
                            <h2 className="section-heading mb-3">Built Around Talent, Partnerships &amp; Execution Velocity</h2>
                            <p className="section-lead mb-3">
                                Solvency Inc is a full-service IT consulting and staffing organization serving Fortune 250+ enterprises. We recognize that skilled people—not layers of bureaucracy—drive transformative engineering outcomes.
                            </p>
                            <p className="section-lead mb-4">
                                Our reputation for sourcing hard-to-find engineering talent led to enduring client partnerships across major technology verticals, delivering specialized consulting with transparency and speed.
                            </p>
                            <div className="d-flex gap-3 flex-wrap">
                                <Link to="/services" className="consult-btn-primary">Our Capabilities →</Link>
                                <Link to="/careers/jobs" className="consult-btn-outline-dark">Join Our Team</Link>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="media-stack-dual">
                                <img src="img/whowe.jpg" className="media-stack-primary" alt="Solvency consulting leadership" style={{ objectPosition: 'center top' }} />
                                <img src="img/whowe1.jpg" className="media-stack-secondary" alt="Solvency engineering team" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* What We Do */}
            <section className="section-band" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-6 order-2 order-lg-1">
                            <div className="media-stack-dual">
                                <img src="img/whatwe2.jpg" className="media-stack-primary" alt="Enterprise systems integration" />
                                <img src="img/whatwe1.jpg" className="media-stack-secondary" alt="Cloud software architecture" />
                            </div>
                        </div>
                        <div className="col-lg-6 order-1 order-lg-2">
                            <span className="section-eyebrow">Practice Scope</span>
                            <h2 className="section-heading mb-3">What We Do</h2>
                            <p className="section-lead mb-3">
                                Solvency Inc brings deep technical resourcing experience across Information Technology, energy, chemicals, pharmaceuticals, rail, infrastructure, manufacturing, and telecommunications.
                            </p>
                            <p className="section-lead mb-0">
                                Our teams engage across Strategic Planning, Systems Integration, Project Management, Application &amp; Software Engineering, Application Maintenance, Product Engineering, and Enterprise IT Advisory to maximize client ROI.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values & Vision */}
            <section className="section-band bg-white">
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-7">
                            <span className="section-eyebrow">Guiding Principles</span>
                            <h2 className="section-heading mb-4">Our Values &amp; Vision</h2>
                            <div className="row g-3">
                                {VALUES.map(([name, desc], idx) => (
                                    <div key={name} className="col-md-6">
                                        <div className="p-3 rounded-3 border h-100" style={{ background: '#f8fafc' }}>
                                            <div className="d-flex align-items-center gap-2 mb-1">
                                                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#1b3df5' }}>0{idx + 1}</span>
                                                <span className="fw-bold" style={{ color: '#0f172a', fontSize: '15px' }}>{name}</span>
                                            </div>
                                            <p className="mb-0 text-secondary" style={{ fontSize: '13.5px', lineHeight: 1.55 }}>{desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="col-lg-5">
                            <div className="media-stack-dual">
                                <img src="img/mission.jpg" className="media-stack-primary" alt="Our mission" />
                                <img src="img/vission.jpg" className="media-stack-secondary" alt="Our vision" />
                            </div>
                            <div className="mt-4 p-3 rounded-3 border bg-light" style={{ fontSize: '13.5px', color: '#334155' }}>
                                <strong style={{ color: '#0f172a' }}>Global Footprint:</strong> {BRANCHES.map(b => b.city).join(' · ')}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
