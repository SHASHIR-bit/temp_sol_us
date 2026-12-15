import { useState } from 'react';
import { messagesAPI } from '../services/api';

export default function ContactSection({ showHeading = true }) {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('idle');

    const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
        setStatus('loading');
        try {
            await messagesAPI.send(form);
            setStatus('success');
            setForm({ name: '', email: '', message: '' });
        } catch {
            setStatus('error');
        }
    };

    return (
        <section className="section-band bg-white" id="contact-detail">
            <div className="container">
                {showHeading && (
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
                        <div>
                            <span className="section-eyebrow">Engage With Us</span>
                            <h2 className="section-heading mb-0">Start a Conversation</h2>
                        </div>
                        <p className="mb-0 text-secondary" style={{ fontSize: '14.5px', maxWidth: '420px' }}>
                            Connect with our Sterling headquarters or engineering delivery teams across consulting, staffing, and data solutions.
                        </p>
                    </div>
                )}

                <div className="contact-shell">
                    <div className="row g-3 mb-4">
                        <div className="col-lg-4">
                            <div className="d-flex align-items-center bg-white border p-3 rounded-3 h-100">
                                <div className="flex-shrink-0 btn-square rounded-circle" style={{ background: 'rgba(27, 61, 245, 0.1)', color: '#1b3df5', width: '40px', height: '40px' }}>
                                    <i className="fas fa-map-marker-alt"></i>
                                </div>
                                <div className="ms-3">
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>Headquarters</div>
                                    <a href="https://maps.app.goo.gl/4aMgGzAeTjd62gkx5" target="_blank" rel="noreferrer" className="text-dark fw-semibold text-decoration-none" style={{ fontSize: '13.5px' }}>
                                        44330 Mercure Cir, Ste 144, Sterling, VA
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="d-flex align-items-center bg-white border p-3 rounded-3 h-100">
                                <div className="flex-shrink-0 btn-square rounded-circle" style={{ background: 'rgba(27, 61, 245, 0.1)', color: '#1b3df5', width: '40px', height: '40px' }}>
                                    <i className="fa fa-phone"></i>
                                </div>
                                <div className="ms-3">
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>Direct Line</div>
                                    <a className="text-dark fw-semibold text-decoration-none" href="tel:+12029824237" style={{ fontSize: '14px' }}>
                                        +1 2029824237
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="d-flex align-items-center bg-white border p-3 rounded-3 h-100">
                                <div className="flex-shrink-0 btn-square rounded-circle" style={{ background: 'rgba(27, 61, 245, 0.1)', color: '#1b3df5', width: '40px', height: '40px' }}>
                                    <i className="fa fa-envelope"></i>
                                </div>
                                <div className="ms-3">
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>Inquiries &amp; Careers</div>
                                    <a className="text-dark fw-semibold text-decoration-none" href="mailto:info@solvency.us" style={{ fontSize: '13px' }}>
                                        info@solvency.us · sales@solvency.us · career@solvency.us
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4 align-items-stretch">
                        <div className="col-lg-6">
                            <div className="contact-map-frame">
                                <iframe
                                    className="w-100 h-100"
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d775.3190790402479!2d-77.47293563036395!3d38.98618964066927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89b63f4d6e2e09d5%3A0x4a0063051344df0f!2s44330%20Mercure%20Cir%20%23144%2C%20Sterling%2C%20VA%2020166%2C%20USA!5e0!3m2!1sen!2sin!4v1730339220582!5m2!1sen!2sin"
                                    style={{ border: 0, minHeight: '340px', display: 'block' }}
                                    allowFullScreen=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Solvency Location"
                                />
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="contact-form-panel d-flex flex-column justify-content-center" id="contact-form">
                                {status === 'success' ? (
                                    <div className="text-center py-4">
                                        <div style={{ fontSize: '42px', marginBottom: '10px' }}>✅</div>
                                        <h4 className="text-white fw-bold mb-2">Inquiry Received</h4>
                                        <p className="mb-3" style={{ color: 'rgba(226, 232, 240, 0.85)', fontSize: '14.5px' }}>
                                            Thank you for reaching out to Solvency Inc. Our team will follow up shortly.
                                        </p>
                                        <button type="button" className="btn btn-light rounded-pill px-4 fw-semibold" onClick={() => setStatus('idle')}>
                                            Send Another Inquiry
                                        </button>
                                    </div>
                                ) : (
                                    <form id="contactForm" onSubmit={handleSubmit}>
                                        <h4 className="text-white fw-bold mb-1" style={{ fontSize: '20px' }}>Send Us a Message</h4>
                                        <p className="mb-3" style={{ fontSize: '13.5px', color: 'rgba(203, 213, 225, 0.78)' }}>
                                            Routed directly to Solvency Inc.'s client &amp; operations desk.
                                        </p>
                                        <div className="mb-3">
                                            <input type="text" id="name" className="form-control py-3" name="name" autoComplete="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
                                        </div>
                                        <div className="mb-3">
                                            <input type="email" id="email" className="form-control py-3" name="email" autoComplete="email" placeholder="Work Email" value={form.email} onChange={handleChange} required />
                                        </div>
                                        <div className="mb-3">
                                            <textarea id="message" className="w-100 form-control py-3" rows="4" name="message" placeholder="How can our consulting or engineering teams assist?" value={form.message} onChange={handleChange} required></textarea>
                                        </div>
                                        {status === 'error' && <p className="text-warning mb-3" style={{ fontSize: '13.5px' }}>Something went wrong. Please try again.</p>}
                                        <button className="consult-btn-primary w-100 justify-content-center" type="submit" disabled={status === 'loading'}>
                                            {status === 'loading' ? 'Sending...' : 'Submit Inquiry →'}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
