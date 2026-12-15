import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { SERVICES } from '../data/companyInfo';

export default function Services() {
    return (
        <>
            <PageHeader
                eyebrow="Capabilities"
                title="Enterprise Technology Services"
                subtitle="Integrated engineering, cloud infrastructure, quality assurance, and talent delivery practices."
                bgClass="services-bg"
            />

            <section className="section-band" style={{ background: '#f8fafc' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                        <div>
                            <span className="section-eyebrow">Practice Directory</span>
                            <h2 className="section-heading mb-0">Exclusive Services</h2>
                        </div>
                        <Link to="/contact" className="consult-btn-outline-dark">
                            Schedule a Consultation →
                        </Link>
                    </div>

                    <div className="row g-4">
                        {SERVICES.map((svc) => (
                            <div key={svc.code} className="col-md-6 col-lg-4">
                                <Link to={svc.to || '/contact'} className="capability-card">
                                    <div className="capability-top">
                                        <span className="capability-num">{svc.code}</span>
                                        <span className="capability-icon"><i className={svc.icon}></i></span>
                                    </div>
                                    <h3 className="capability-title">{svc.title}</h3>
                                    <p className="capability-desc">{svc.details}</p>
                                    <div className="capability-footer">
                                        <span>{svc.tag}</span>
                                        <span>{svc.to ? 'View Platform ↗' : 'Discuss Need ↗'}</span>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
