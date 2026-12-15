import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { messagesAPI } from '../services/api';

const CLIENT_LOGOS = [
    'adp.png',
    'biocon.png',
    'cai.jpeg',
    'cognizant.png',
    'dhl.png',
    'ericsson.png',
    'ibm.png',
    'infosys.png',
    'mphasis.png',
    'oracle.png',
    'virtusa.png',
    'xerox.png',
    'ascendion-logo.jpg',
    'Capital_One_logo.png',
];

const INDUSTRIES = [
    { img: 'img/project-7.jpg', title: 'IOT & OEM', delay: '.2s' },
    { img: 'img/banking.jpg', title: 'BANKING AND FINANCIAL', delay: '.3s' },
    { img: 'img/project-4.jpg', title: 'EDUCATION', delay: '.4s' },
    { img: 'img/project-5.jpg', title: 'INSURANCE', delay: '.2s' },
    { img: 'img/scm.jpg', title: 'SUPPLY CHAIN MANAGEMENT', delay: '.3s' },
    { img: 'img/retail.jpg', title: 'RETAIL', delay: '.4s' },
];

export default function Home() {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('idle'); // idle | loading | success | error

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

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
            {/* Showcase Hero Start */}
            <div className="showcase">
                <Navbar transparent />
                <img src="/img/hero-transformed.jpeg" alt="Solvency Inc IT Solutions" />
                <div className="overlay">
                    <div className="carousel-caption">
                        <div className="container carousel-content">
                            <h6 className="bestIt h4 animated fadeInUp mb-3">Best IT Solutions</h6>
                            <h1 className="text-white display-1 title hero-title mb-3 animated fadeInRight">Solvency Inc</h1>
                            <p className="mb-0 text-white fs-5 sub-title animated fadeInDown">
                                <span>Technology</span> | <span>Development</span> | <span>Consulting</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            {/* Showcase Hero End */}

            {/* About Start */}
            <div className="container-fluid py-5">
                <div className="container py-3">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="text-primary">About Us</h5>
                            <h1 className="mb-4">Empowering Success: Solvency Inc's Vision for IT Innovation</h1>
                            <p className="mb-4">
                                At Solvency Inc, we believe in a different approach to Information Technology. We're not just another Information Technology Company — we're a group of passionate individuals who understand that people are at the heart of the IT industry. We believe that by putting people first, we can create a unique advantage in providing top-notch IT consulting and staffing services to Fortune 250+ organizations. Solvency Inc isn't just about technology; it's about people, partnerships, and delivering high-quality solutions without the overhead of large consulting firms.
                            </p>
                            <Link to="/about" className="btn btn-about btn1c rounded-pill px-5 py-3">
                                More Details
                            </Link>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="about-div">
                                <img src="/img/about-1.jpg" className="img-fluid rounded stack-primary" alt="Solvency Team Collaboration" />
                                <div className="stack-secondary-wrap">
                                    <img src="/img/about-2.jpg" className="img-fluid rounded" alt="Solvency Consulting" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* About End */}

            {/* About AI Start */}
            <div className="container-fluid py-5 bg-light">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-6 wow fadeIn" data-wow-delay="0.1s">
                            <div className="about-img">
                                <img className="img-fluid" src="/img/ai5.jpg" alt="Data-Driven AI Solutions" />
                            </div>
                        </div>
                        <div className="col-lg-6 wow fadeIn" data-wow-delay="0.3s">
                            <h1 className="mb-4">We Make Your Business Smarter with Data-Driven Decisions</h1>
                            <p className="mb-3">
                                Unlock the power of artificial intelligence to propel your business into the future with Solvency Inc. Our innovative AI solutions are designed to optimize operations, enhance decision-making, and drive sustainable growth. With cutting-edge technology at your fingertips, you can streamline processes, identify opportunities, and stay ahead of the competition.
                            </p>
                            <p className="mb-4">
                                At Solvency Inc, we understand the unique challenges businesses face in today's dynamic landscape. That's why our team of experts is committed to delivering tailored AI solutions that align with your objectives and drive measurable results. From predictive analytics to machine learning algorithms, we harness the full potential of AI to empower your business and drive success.
                            </p>
                            <div className="row g-2 mb-4">
                                <div className="col-12">
                                    <h6 className="mb-2"><i className="fa fa-check text-primary me-2"></i>Professional AI/ML and Data Engineers</h6>
                                    <h6 className="mb-2"><i className="fa fa-check text-primary me-2"></i>24/7 Support</h6>
                                    <h6 className="mb-0"><i className="fa fa-check text-primary me-2"></i>Fair Prices</h6>
                                </div>
                            </div>
                            <Link className="btn btn-about btn1c rounded-pill px-5 py-3" to="/products">
                                Read More
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            {/* About AI End */}

            {/* E-Verify Start */}
            <div className="container-fluid py-5">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="text-primary">E-verify</h5>
                            <h1 className="mb-4">Solvency Inc is an E-verified company.</h1>
                            <p className="mb-0">
                                U.S. law requires companies to employ only individuals who may legally work in the United States — either U.S. citizens, or foreign citizens who have the necessary authorization. This diverse workforce contributes greatly to the vibrancy and strength of our economy, and Solvency Inc maintains full E-Verify compliance across all engagements.
                            </p>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="everify-img">
                                <img src="/img/everify.png" className="img-fluid" alt="E-Verify Certified Employer" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* E-Verify End */}

            {/* Clients Start */}
            <div className="container-fluid py-5 client-section">
                <div className="container">
                    <div className="header-section mb-4">
                        <h2 className="title text-center">Clients</h2>
                    </div>
                </div>
                <div style={{ overflow: 'hidden', position: 'relative', width: '100%' }}>
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '100px', background: 'linear-gradient(to right, #fff, transparent)', zIndex: 2, pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '100px', background: 'linear-gradient(to left, #fff, transparent)', zIndex: 2, pointerEvents: 'none' }} />
                    <style>{`
                        @keyframes marquee {
                            0% { transform: translateX(0); }
                            100% { transform: translateX(-50%); }
                        }
                        .marquee-track {
                            display: flex;
                            align-items: center;
                            width: max-content;
                            animation: marquee 28s linear infinite;
                            will-change: transform;
                        }
                        .marquee-track:hover { animation-play-state: paused; }
                        .marquee-logo {
                            height: 64px;
                            width: auto;
                            max-width: 120px;
                            object-fit: contain;
                            margin: 0 36px;
                            filter: grayscale(25%);
                            opacity: 0.85;
                            transition: filter 0.3s, opacity 0.3s, transform 0.3s;
                        }
                        .marquee-logo:hover { filter: grayscale(0%); opacity: 1; transform: scale(1.08); }
                    `}</style>
                    <div className="marquee-track">
                        {CLIENT_LOGOS.map((img, i) => (
                            <img key={`a-${i}`} src={`/img/${img}`} alt={img.replace(/\.[^.]+$/, '')} className="marquee-logo" loading="lazy" />
                        ))}
                        {CLIENT_LOGOS.map((img, i) => (
                            <img key={`b-${i}`} src={`/img/${img}`} alt="" className="marquee-logo" loading="lazy" aria-hidden="true" />
                        ))}
                    </div>
                </div>
            </div>
            {/* Clients End */}

            {/* Exclusive Services Start */}
            <section className="section-services">
                <div className="container">
                    <div className="row justify-content-center text-center">
                        <div className="col-md-10 col-lg-8">
                            <div className="header-section">
                                <h2 className="title">Exclusive Services</h2>
                                <p className="description">Services Built Specifically For Your Business</p>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <Link to="/products" className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fab fa-asymmetrik"></i></span>
                                    <h3 className="title">Data and AI</h3>
                                    <p className="description">AI services can help solve complex data management and AI problems. We accelerate your Data and AI transformation across your hybrid multicloud environment by providing agile, integrated, flexible solutions for your enterprise data estate.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </Link>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fas fa-laptop-code"></i></span>
                                    <h3 className="title">Application Development</h3>
                                    <p className="description">We develop fully Dynamic and Interactive UI Websites with user friendly interface by our team of highly skilled and experienced professional developers.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fa fa-cloud"></i></span>
                                    <h3 className="title">Cloud Development</h3>
                                    <p className="description">Cloud storage is a way of effectively utilizing modern cloud data storage technology and distributed infrastructure so enterprise workloads stay scalable and available.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fas fa-business-time"></i></span>
                                    <h3 className="title">Business Process Outsourcing</h3>
                                    <p className="description">Solvency Inc is a leading provider of Business Process Outsourcing (BPO) focusing on the complex, voice and non-voice based segment of customer-care services.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fa fa-industry"></i></span>
                                    <h3 className="title">InfraStructure Management</h3>
                                    <p className="description">Our Services caters to the three most crucial principles of global business: Growth through partnership, Service Delivery Excellence &amp; Transformation Focused Execution.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fas fa-chart-pie"></i></span>
                                    <h3 className="title">Software Quality Testing</h3>
                                    <p className="description">Solvency Inc is dedicated to providing meticulous Quality Assurance (QA) services, ensuring the reliability and performance of software products. With an unwavering focus on quality, we consistently deliver high-quality software solutions.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* Exclusive Services End */}

            {/* Industries Start */}
            <div className="container-fluid project py-5" id="industries">
                <div className="container">
                    <div className="text-center mx-auto pb-4 wow fadeIn" data-wow-delay=".3s" style={{ maxWidth: '600px' }}>
                        <h5 className="text-primary">Solvency Inc</h5>
                        <h1>Industries</h1>
                    </div>
                    <div className="row g-4">
                        {INDUSTRIES.map((ind) => (
                            <div key={ind.title} className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay={ind.delay}>
                                <div className="project-item">
                                    <div className="project-img">
                                        <img src={`/${ind.img}`} className="img-fluid rounded" alt={ind.title} />
                                        <div className="project-content">
                                            <div className="text-center">
                                                <h4 className="text-white mb-0 fs-5">{ind.title}</h4>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* Industries End */}

            {/* Branches Start */}
            <div className="container-fluid blog py-5 bg-light">
                <div className="container">
                    <div className="text-center mx-auto pb-4 wow fadeIn" data-wow-delay=".3s" style={{ maxWidth: '600px' }}>
                        <h5 className="text-primary">Locations</h5>
                        <h1>Our Branches</h1>
                    </div>
                    <div className="row g-4 justify-content-center">
                        <div className="col-lg-4 col-md-6 wow fadeIn" data-wow-delay=".2s">
                            <div className="blog-item position-relative bg-white rounded overflow-hidden">
                                <img src="/img/branches/1.jpg" className="branch-photo rounded-top" alt="USA Headquarters Sterling VA" />
                                <span className="branch-badge px-3 py-2 bg-secondary text-white rounded fw-semibold small">Headquarters - USA</span>
                                <div className="blog-content text-center px-3 pt-3">
                                    <span className="text-secondary fw-semibold">info@solvency.us</span>
                                    <p className="py-2 px-2 mb-0">44330 Mercure Cir, Ste 144, Sterling, VA-20166-USA</p>
                                </div>
                                <div className="blog-coment d-flex justify-content-between px-4 py-2 border-top bg-primary rounded-bottom">
                                    <a href="tel:+12029824237" className="text-white">
                                        <small><i className="fas fa-phone me-2 text-secondary"></i>+1 2029824237</small>
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4 col-md-6 wow fadeIn" data-wow-delay=".3s">
                            <div className="blog-item position-relative bg-white rounded overflow-hidden">
                                <img src="/img/branches/2.jpeg" className="branch-photo rounded-top" alt="India Hyderabad Office" />
                                <span className="branch-badge px-3 py-2 bg-secondary text-white rounded fw-semibold small">India - Hyderabad</span>
                                <div className="blog-content text-center px-3 pt-3">
                                    <span className="text-secondary fw-semibold">info@solvency.in</span>
                                    <p className="py-2 px-2 mb-0">Street No.1, Kakathiya Nagar, Habsiguda, Hyderabad-500007, Telangana, India.</p>
                                </div>
                                <div className="blog-coment d-flex justify-content-between flex-wrap gap-2 px-4 py-2 border-top bg-primary rounded-bottom">
                                    <a href="tel:+917995974333" className="text-white">
                                        <small><i className="fas fa-phone me-2 text-secondary"></i>+91 79959 74333</small>
                                    </a>
                                    <a href="tel:8665944637" className="text-white">
                                        <small><i className="fa fa-fax me-2 text-secondary"></i>Fax 866 594 4637</small>
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4 col-md-6 wow fadeIn" data-wow-delay=".4s">
                            <div className="blog-item position-relative bg-white rounded overflow-hidden">
                                <img src="/img/branches/31.jpg" className="branch-photo rounded-top" alt="India Khammam IT Hub Office" />
                                <span className="branch-badge px-3 py-2 bg-secondary text-white rounded fw-semibold small">India - Khammam</span>
                                <div className="blog-content text-center px-3 pt-3">
                                    <span className="text-secondary fw-semibold">info@solvency.in</span>
                                    <p className="py-2 px-2 mb-0">IT HUB, 5th Floor, Block-B, Indira Nagar, Khammam, Telangana-507002, India.</p>
                                </div>
                                <div className="blog-coment d-flex justify-content-between flex-wrap gap-2 px-4 py-2 border-top bg-primary rounded-bottom">
                                    <a href="tel:+917995974333" className="text-white">
                                        <small><i className="fas fa-phone me-2 text-secondary"></i>+91 79959 74333</small>
                                    </a>
                                    <a href="tel:8665944637" className="text-white">
                                        <small><i className="fa fa-fax me-2 text-secondary"></i>Fax 866 594 4637</small>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Branches End */}

            {/* Contact Start */}
            <div className="container-fluid py-5" id="contact-detail">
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
                            <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".4s">
                                <div className="d-flex bg-light p-3 rounded h-100 align-items-center">
                                    <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{ width: '44px', height: '44px' }}>
                                        <i className="fa fa-envelope text-white"></i>
                                    </div>
                                    <div className="ms-3 contact-us">
                                        <h4 className="text-primary mb-1">Email Us</h4>
                                        <a className="h5 mb-0 d-block" href="mailto:info@solvency.us">
                                            info@solvency.us<br />sales@solvency.us<br />career@solvency.us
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
                                <div className="p-4 rounded contact-form h-100 d-flex flex-column justify-content-center">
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
                                        <form id="homeContactForm" onSubmit={handleSubmit}>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    id="home-name"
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
                                                    id="home-email"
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
                                                    id="home-message"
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
                                                    Something went wrong sending your message. Please email info@solvency.us or try again.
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
