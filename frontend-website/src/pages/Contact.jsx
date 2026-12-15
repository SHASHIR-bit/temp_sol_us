import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { messagesAPI } from '../services/api';

export default function Contact() {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('idle'); // idle | loading | success | error

    const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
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
        <>
            <PageHeader title="Contact Us" bgClass="contact-bg" />

            {/* Contact Start */}
            <div className="container-fluid py-5">
                <div className="container">
                    <div className="text-center mx-auto pb-4 wow fadeIn" data-wow-delay=".3s" style={{ maxWidth: '800px' }}>
                        <h5 className="text-primary">Get In Touch</h5>
                        <h1 className="mb-2">Contact for any query</h1>
                    </div>
                    <div className="contact-detail position-relative p-4 p-lg-5">
                        <div className="row g-4 mb-4 justify-content-center">
                            <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".2s">
                                <div className="d-flex bg-light p-3 rounded h-100 align-items-center">
                                    <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{ width: '44px', height: '44px' }}>
                                        <i className="fas fa-map-marker-alt text-white"></i>
                                    </div>
                                    <div className="ms-3 contact-us">
                                        <h4 className="text-primary mb-1">Address</h4>
                                        <a href="https://maps.app.goo.gl/C7zyko2EVNzLsrRd8" target="_blank" rel="noreferrer" className="h5 mb-0 d-block">
                                            44330 Mercure Cir, Ste 144 Sterling, VA-20166-USA
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".3s">
                                <div className="d-flex bg-light p-3 rounded h-100 align-items-center">
                                    <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{ width: '44px', height: '44px' }}>
                                        <i className="fa fa-phone text-white"></i>
                                    </div>
                                    <div className="ms-3 contact-us">
                                        <h4 className="text-primary mb-1">Call Us</h4>
                                        <a className="h5 mb-0 d-block" href="tel:+12029824237">+1 2029824237</a>
                                    </div>
                                </div>
                            </div>
                            <div className="col-xl-4 col-lg-6 wow fadeIn contact-email" data-wow-delay=".4s">
                                <div className="d-flex bg-light p-3 rounded h-100 align-items-center">
                                    <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{ width: '44px', height: '44px' }}>
                                        <i className="fa fa-envelope text-white"></i>
                                    </div>
                                    <div className="ms-3 contact-us">
                                        <h4 className="text-primary mb-1">Email Us</h4>
                                        <a className="h5 mb-0 d-block" href="mailto:info@solvency.us">
                                            <span>info@solvency.us<br />sales@solvency.us<br />career@solvency.us</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="row g-4 align-items-stretch">
                            <div className="col-lg-6 wow fadeIn" data-wow-delay=".2s">
                                <div className="p-3 h-100 rounded contact-map" style={{ minHeight: '380px' }}>
                                    <iframe
                                        className="rounded w-100 h-100"
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d775.3190790402479!2d-77.47293563036395!3d38.98618964066927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89b63f4d6e2e09d5%3A0x4a0063051344df0f!2s44330%20Mercure%20Cir%20%23144%2C%20Sterling%2C%20VA%2020166%2C%20USA!5e0!3m2!1sen!2sin!4v1730339220582!5m2!1sen!2sin"
                                        style={{ border: 0, minHeight: '348px' }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title="Solvency Location"
                                    ></iframe>
                                </div>
                            </div>
                            <div className="col-lg-6 wow fadeIn" data-wow-delay=".3s">
                                <div className="p-4 rounded contact-form h-100 d-flex flex-column justify-content-center" id="contact-form">
                                    {status === 'success' ? (
                                        <div className="bg-white rounded p-5 text-center">
                                            <div style={{ fontSize: '48px', marginBottom: '10px' }} className="text-success">
                                                <i className="fas fa-check-circle"></i>
                                            </div>
                                            <h4 style={{ color: '#003366', fontWeight: 700 }}>Message Sent!</h4>
                                            <p className="text-muted mb-3">
                                                We've received your message and will get back to you shortly.
                                            </p>
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary rounded-pill px-4"
                                                onClick={() => setStatus('idle')}
                                            >
                                                Send Another
                                            </button>
                                        </div>
                                    ) : (
                                        <form id="contactForm" onSubmit={handleSubmit}>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    id="name"
                                                    className="form-control border-0 py-3"
                                                    name="name"
                                                    autoComplete="name"
                                                    placeholder="Your Name"
                                                    value={form.name}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                            <div className="mb-3">
                                                <input
                                                    type="email"
                                                    id="email"
                                                    className="form-control border-0 py-3"
                                                    name="email"
                                                    autoComplete="email"
                                                    placeholder="Your Email"
                                                    value={form.email}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                            <div className="mb-3">
                                                <textarea
                                                    id="message"
                                                    className="w-100 form-control border-0 py-3"
                                                    rows="5"
                                                    name="message"
                                                    placeholder="Message"
                                                    value={form.message}
                                                    onChange={handleChange}
                                                    required
                                                ></textarea>
                                            </div>
                                            {status === 'error' && (
                                                <p className="text-warning mb-3 small">
                                                    Something went wrong. Please email info@solvency.us or try again.
                                                </p>
                                            )}
                                            <div className="text-start">
                                                <button className="btn bg-secondary text-white py-3 px-5" type="submit" disabled={status === 'loading'}>
                                                    {status === 'loading' ? 'Sending...' : 'Send Message'}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Contact End */}
        </>
    );
}
