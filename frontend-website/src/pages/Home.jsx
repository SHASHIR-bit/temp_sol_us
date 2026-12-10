import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Home() {
    return (
        <>
            <Navbar />

        {/*  Carousel Start  */}
        <div className="showcase">
        <img src="img/hero-transformed.jpeg" alt="First slide" />
                        <div className="carousel-caption overlay ">
                            <div className="container carousel-content">
                                
                                <h6 className=" bestIt h4 animated fadeInUp">Best IT Solutions</h6>
                                <h1 className="text-white display-1 title hero-title mb-4 animated fadeInRight">Solvency Inc</h1>
                                <p className="mb-4 text-white fs-5 sub-title animated fadeInDown"><span>Technology</span> | <span>Development</span> |<span> Consulting</span></p>
                                {/*  <a href="contact.html" className="ms-2"><button type="button" className="px-4 py-sm-3 px-sm-5 btn btn-primary rounded-pill carousel-content-btn2 animated fadeInRight">Contact Us</button></a>  */}
                            </div>
                        </div>
        </div>
        {/*  Carousel End  */}


        {/*  About Start  */}
        <div className="container-fluid py-5 my-5">
            <div className="container pt-5">
                <div className="row g-5">
                    <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".5s">
                        <h5 className="text-primary">About Us</h5>
                        <h1 className="mb-4">Empowering Success: Solvency Inc's Vision for IT Innovation</h1>
                        
                        <p className="mb-4">At Solvency Inc, we believe in a different approach to Information Technology. we're not just another Information Technology Company we're a group of passionate individuals who understand that people are at the heart of the IT industry. We believe that by putting people first, we can create a unique advantage in providing top-notch IT consulting and staffing services to Fortune 250+ organizations. Solvency Inc isn't just about technology it's about people, partnerships, and delivering high-quality solutions without the overhead of large consulting firms.</p>
                        <a href="/about" className="btn btn-about btn1c rounded-pill px-5 py-3 ">More Details</a>
                    </div>
                    <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                        <div className="h-100 about-div position-relative">
                            <img src="img/about-1.jpg" className="img-fluid w-75 rounded" alt="about-1" style={{"marginBottom":"25%"}} />
                            <div className="position-absolute w-75" style={{"top":"25%","left":"25%"}}>
                                <img src="img/about-2.jpg" className="img-fluid w-100 rounded" alt="about-2" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        {/*  About End  */}

        {/* About AI */}

    <div className="container-fluid py-5">
        <div className="container">
            <div className="row g-5 align-items-center">
                <div className="col-lg-6 wow fadeIn" data-wow-delay="0.1s">
                    <div className="about-img">
                        <img className="img-fluid" src="img/ai5.jpg" />
                    </div>
                </div>
                <div className="pt-2 col-lg-6 wow fadeIn" data-wow-delay="0.5s">
                    <h1 className="mb-4 pt-4">We Make Your Business Smarter with Data-Driven Decisions</h1>
                    <p className="mb-4">Unlock the power of artificial intelligence to propel your business into the future with Solvency Inc.
                         Our innovative AI solutions are designed to optimize operations, enhance decision-making, and drive sustainable growth.
                          With cutting-edge technology at your fingertips, you can streamline processes, identify opportunities, and stay ahead of the competition.</p>
                    <p className="mb-4">At Solvency Inc, we understand the unique challenges businesses face in today's dynamic landscape. 
                        That's why our team of experts is committed to delivering tailored AI solutions that align with your objectives and drive measurable results. 
                        From predictive analytics to machine learning algorithms, we harness the full potential of AI to empower your business and drive success.</p>
                    <div className="row g-3">
                        <div className="col-sm-8">
                            <h6 className="mb-3"><i className="fa fa-check text-primary me-2"></i>Professional AI/ML and Data Engineers</h6>
                            <h6 className="mb-3"><i className="fa fa-check text-primary me-2"></i>24/7 Support</h6>
                            <h6 className="mb-0"><i className="fa fa-check text-primary me-2"></i>Fair Prices</h6>
                        </div>
                    </div>
                    <div className="d-flex align-items-center mt-4">
                        <a className="btn btn-about btn1c rounded-pill px-5 py-3" href="ai.html">Read More</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
    {/*  About AI End */}

        {/*  Everify Start  */}
        <div className="container-fluid pt-5 mt-5">
            <div className="container py-5">
                <div className="row g-5">
                    <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".5s">
                        <h5 className="text-primary">E-verify</h5>
                        <h1 className="mb-4">Solvency Inc is an E-verified company.</h1>
                        <p>U.S. law requires companies to employ only individuals who may legally work in the United States - either U.S. citizens, or foreign citizens who have the necessary authorization. This diverse workforce contributes greatly to the vibrancy and strength of our economy, but that same strength also attracts unauthorized employment.</p>
                        {/*  <p className="mb-4">At Solvency Inc, we're not just another Information Technology Company we're a group of passionate individuals who understand that people are at the heart of the IT industry. We believe that by putting people first, we can create a unique advantage in providing top-notch IT consulting and staffing services to Fortune 250+ organizations. Solvency Inc isn't just about technology it's about people, partnerships, and delivering high-quality solutions without the overhead of large consulting firms.</p>  */}
                        {/*  <a   className="btn btn-secondary rounded-pill px-5 py-3 text-white">More Details</a>  */}
                    </div>
                    <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                        <div className="h-100 position-relative everify-img">
                            <img src="img/everify.png" className="img-fluid w-105" alt="everify" style={{"marginLeft":"5%"}} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        {/*  Whowe End  */}

        {/*  Clients Start  */}
        <div className="container-fluid py-5 client-section">
            <div className="container">
                <div className="header-section mb-4">
                    <h2 className="title text-center">Clients</h2>
                </div>
            </div>
            {/* Infinite marquee */}
            <div style={{ overflow: 'hidden', position: 'relative', width: '100%' }}>
                {/* Left/right fade masks */}
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '120px', background: 'linear-gradient(to right, #fff, transparent)', zIndex: 2, pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '120px', background: 'linear-gradient(to left, #fff, transparent)', zIndex: 2, pointerEvents: 'none' }} />

                <style>{`
                    @keyframes marquee {
                        0%   { transform: translateX(0); }
                        100% { transform: translateX(-50%); }
                    }
                    .marquee-track {
                        display: flex;
                        width: max-content;
                        animation: marquee 28s linear infinite;
                        will-change: transform;
                    }
                    .marquee-track:hover { animation-play-state: paused; }
                    .marquee-logo {
                        height: 72px;
                        width: auto;
                        max-width: 120px;
                        object-fit: contain;
                        margin: 0 40px;
                        filter: grayscale(30%);
                        opacity: 0.85;
                        transition: filter 0.3s, opacity 0.3s, transform 0.3s;
                    }
                    .marquee-logo:hover { filter: grayscale(0%); opacity: 1; transform: scale(1.08); }
                `}</style>

                <div className="marquee-track">
                    {/* Original strip */}
                    {['adp.png','biocon.png','cai.jpeg','cognizant.png','dhl.png','ericsson.png','ibm.png','infosys.png','mphasis.png','oracle.png','virtusa.png','xerox.png','ascendion-logo.jpg','Capital_One_logo.png'].map((img, i) => (
                        <img key={`a-${i}`} src={`img/${img}`} alt={img.replace(/\.[^.]+$/, '')} className="marquee-logo" loading="lazy" />
                    ))}
                    {/* Duplicate for seamless loop */}
                    {['adp.png','biocon.png','cai.jpeg','cognizant.png','dhl.png','ericsson.png','ibm.png','infosys.png','mphasis.png','oracle.png','virtusa.png','xerox.png','ascendion-logo.jpg','Capital_One_logo.png'].map((img, i) => (
                        <img key={`b-${i}`} src={`img/${img}`} alt={img.replace(/\.[^.]+$/, '')} className="marquee-logo" loading="lazy" aria-hidden="true" />
                    ))}
                </div>
            </div>
        </div>
        {/*  Clients End  */}


        {/*  Services Start  */}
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
                    {/*  Single Service  */}
                    <a href="Data-Aiml.html"  className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fab fa-asymmetrik"></i>
                                </span>
                                <h3 className="title">Data and AI</h3>
                                <p className="description">AI services can help solve complex data management and AI problems. We accelerate your Data and AI transformation across your hybrid multicloud environment by providing agile, integrated, flexible solutions for your enterprise data estate.</p>
                                {/*  <a href="#" className="learn-more">Learn More</a>  */}
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </a>
                    {/*  / End Single Service  */}
                    {/*  Single Service  */}
                    <div className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fas fa-laptop-code"></i>
                                </span>
                                <h3 className="title">Application Development</h3>
                                <p className="description">We develop fully Dynamic and Interactive UI Websites with user friendly interface by our team of highly skilled and experienced professional developers.</p>
                                {/*  <a    className="learn-more">Learn More</a>  */}
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </div>
                    {/*  / End Single Service  */}     
                    
                    {/*  Single Service  */}
                    <div className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fa fa-cloud"></i>
                                </span>
                                <h3 className="title">Cloud Development</h3>
                                <p className="description">Cloud storage is a way of effectively utilizing the actuality data storage technology and resources so as to make them available over the cloud.</p>
                                {/*  <a    className="learn-more">Learn More</a>  */}
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </div>
                    {/*  / End Single Service  */}
                    
                    {/*  Single Service  */}
                    <div className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fas fa-business-time"></i>
                                </span>
                                <h3 className="title">Business Process Outsourcing</h3>
                                <p className="description">Solvency Inc is a leading provider of Business Process Outsourcing (BPO) focusing on the complex, voice and non-voice based segment of customer-care services.</p>
                                {/*  <a    className="learn-more">Learn More</a>  */}
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </div>
                    {/*  / End Single Service  */}
                    
                    {/*  Single Service  */}
                    <div className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fa fa-industry"></i>
                                </span>
                                <h3 className="title">InfraStructure Management</h3>
                                <p className="description">Our Services caters to the three most crucial principles of global business: Growth through partnership, Service Delivery Excellence & Transformation Focused Execution.</p>
                            
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </div>
                    {/*  / End Single Service  */}
                    {/*  Single Service  */}
                    <div className="col-md-6 col-lg-4">
                        <div className="single-service">
                            <div className="content">
                                <span className="icon">
                                    <i className="fas fa-chart-pie"></i>
                                </span>
                                <h3 className="title">Software Quality Testing</h3>
                                <p className="description">Solvency Inc is dedicated to providing meticulous Quality Assurance (QA) services, ensuring the reliability and performance of software products. With an unwavering focus on quality, we consistently deliver high-quality software solutions.</p>
                                {/*  <a    className="learn-more">Learn More</a>  */}
                            </div>
                            <span className="circle-before"></span>
                        </div>
                    </div>
                    {/*  / End Single Service  */}
                </div>
            </div>
        </section>
        {/*  Services End  */}


        {/*  Industries Start  */}
        <div className="container-fluid project py-5 mb-5" id="industries">
            <div className="container">
                <div className="text-center mx-auto pb-5 wow fadeIn" data-wow-delay=".3s" style={{"maxWidth":"600px"}}>
                    <h5 className="text-primary">Solvency Inc</h5>
                    <h1>Industries</h1>
                </div>
                <div className="row g-5">
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".5s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/project-7.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">IOT & OEM</h4>
                                        {/*  <p className="m-0 text-white">Marketing Analysis</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".3s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/banking.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">BANKING AND FINANCIAL</h4>
                                        {/*  <p className="m-0 text-white">Web Analysis</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".5s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/project-4.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">EDUCATION</h4>
                                        {/*  <p className="m-0 text-white">Cyber Security Core</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".7s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/project-5.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">INSURANCE</h4>
                                        {/*  <p className="m-0 text-white">Upcomming Phone</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".3s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/scm.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">SUPPLY CHAIN MANAGEMENT</h4>
                                        {/*  <p className="m-0 text-white">Web Analysis</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4 wow fadeIn" data-wow-delay=".5s">
                        <div className="project-item">
                            <div className="project-img">
                                <img src="img/retail.jpg" className="img-fluid w-100 rounded" alt="" />
                                <div className="project-content">
                                    <div className="text-center">
                                        <h4 className="text-white">RETAIL</h4>
                                        {/*  <p className="m-0 text-white">Marketing Analysis</p>  */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        {/*  Industries End  */}

        {/*  Branches Start  */}
        <div className="container-fluid blog py-5 mb-5">
            <div className="container">
                <div className="text-center mx-auto pb-5 wow fadeIn" data-wow-delay=".3s" style={{"maxWidth":"600px"}}>
                    <h5 className="text-primary">Locations</h5>
                    <h1>Our Branches.</h1>
                </div>
                <div className="row g-5 justify-content-center">
                    <div className="col-lg-6 col-xl-4 wow fadeIn" data-wow-delay=".3s">
                        <div className="blog-item position-relative bg-light rounded">
                            <img src="img/branches/1.jpg" className="img-fluid w-100 rounded-top" alt="" />
                            <span className="position-absolute px-4 py-3 bg-secondary text-white rounded" style={{"top":"-28px","right":"20px"}}>Headquarters - USA</span>
                            <div className="blog-content text-center position-relative px-3" style={{"marginTop":"10px"}}>
                                {/*  <h5 className="">☎ +1 2029824237</h5>  */}
                                <span className="text-secondary">info@solvency.us</span>
                                <p className="py-2 px-4">44330 Mercure Cir, ste 144 Sterling,VA-20166-USA</p>
                            </div>
                            <div className="blog-coment d-flex justify-content-between px-4 py-2 border bg-primary rounded-bottom">
                                <a href="tel:+1 2029824237" className="text-white"><small><i className="fas fa-phone me-2 text-secondary"></i>+1 2029824237</small></a>
                                {/*  <a   className="text-white"><small><i className="fa fa-comments me-2 text-secondary"></i>5 Comments</small></a>  */}
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-6 col-xl-4 wow fadeIn" data-wow-delay=".3s">
                        <div className="blog-item position-relative bg-light rounded">
                            <img src="img/branches/2.jpeg" className="img-fluid w-100 rounded-top" alt="" />
                            <span className="position-absolute px-4 py-3 bg-secondary text-white rounded" style={{"top":"-28px","right":"20px"}}>India - Hyderabad</span>
                            <div className="blog-content text-center position-relative px-3" style={{"marginTop":"10px"}}>
                                {/*  <h5 className="">☎ +91 79959 74333 <br/> Fax🖷: 866 594 4637</h5>  */}
                                <span className="text-secondary">info@solvency.in</span>
                                <p className="py-2 px-4">Street No.1, Kakathiya Nagar, Habsiguda, Hyderabad-500007, Telangana India.</p>
                            </div>
                            <div className="blog-coment d-flex justify-content-between px-4 py-2 border bg-primary rounded-bottom">
                                <a href="tel:+91 79959 74333" className="text-white"><small><i className="fas fa-phone me-2 text-secondary"></i>+91 79959 74333</small></a>
                                <a href="tel:866 594 4637" className="text-white"><small><i className="fa fa-fax me-2 text-secondary"></i>Fax 866 594 4637</small></a>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-6 col-xl-4 wow fadeIn" data-wow-delay=".3s">
                        <div className="blog-item position-relative bg-light rounded">
                            <img src="img/branches/31.jpg" className="img-fluid w-100 rounded-top" alt="" />
                            <span className="position-absolute px-4 py-3 bg-secondary text-white rounded" style={{"top":"-28px","right":"20px"}}>India - Khammam</span>
                            <div className="blog-content text-center position-relative px-3" style={{"marginTop":"10px"}}>
                                {/*  <h5 className="">☎ +91 79959 74333
                                    <br/>
                                    Fax🖷: 866 594 4637</h5>  */}
                                <span className="text-secondary">info@solvency.in</span>
                                <p className="py-2 px-4">IT HUB, 5th Floor, Block-B, Indira Nagar, Khammam, Telangana-507002, India.

                                </p>
                            </div>
                            <div className="blog-coment d-flex justify-content-between px-4 py-2 border bg-primary rounded-bottom">
                                <a href="tel:+91 79959 74333" className="text-white"><small><i className="fas fa-phone me-2 text-secondary"></i>+91 79959 74333</small></a>
                                <a href="tel:866 594 4637" className="text-white"><small><i className="fa fa-fax me-2 text-secondary"></i>Fax 866 594 4637</small></a>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </div>
        </div>
        {/*  Branches End  */}


        {/*  Contact Start  */}
        <div className="container-fluid py-5 mb-5" id="contact-detail">
            <div className="container">
                <div className="text-center mx-auto pb-5 wow fadeIn" data-wow-delay=".3s" style={{"maxWidth":"800px"}}>
                    <h5 className="text-secondary">Get In Touch</h5>
                    <h1 className="mb-3">Contact for any query</h1>
                </div>
                <div className="contact-detail position-relative p-5">
                    <div className="row g-5 mb-5 justify-content-center">
                        <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".3s">
                            <div className="d-flex bg-light p-3 rounded">
                                <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{"width":"44px","height":"44px"}}>
                                    <i className="fas fa-map-marker-alt text-white"></i>
                                </div>
                                <div className="ms-3 contact-us">
                                    <h4 className="text-primary">Address</h4>
                                    <a href="https://maps.app.goo.gl/4aMgGzAeTjd62gkx5" target="_blank" className="h5">44330 Mercure Cir,ste 144 Sterling,VA-20166-USA</a>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".5s">
                            <div className="d-flex bg-light p-3 rounded">
                                <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{"width":"44px","height":"44px"}}>
                                    <i className="fa fa-phone text-white"></i>
                                </div>
                                <div className="ms-3 contact-us">
                                    <h4 className="text-primary">Call Us</h4>
                                    <a className="h5" href="tel:+0123456789" target="_blank">+1 2029824237</a>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-4 col-lg-6 wow fadeIn" data-wow-delay=".7s">
                            <div className="d-flex bg-light p-3 rounded">
                                <div className="flex-shrink-0 btn-square bg-primary rounded-circle" style={{"width":"44px","height":"44px"}}>
                                    <i className="fa fa-envelope text-white"></i>
                                </div>
                                <div className="ms-3 contact-us">
                                    <h4 className="text-primary">Email Us</h4>
                                    <a className="h5" href="mailto:info@example.com" target="_blank">info@solvency.us
                                        sales@solvency.us
                                        career@solvency.us</a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row g-5">
                        <div className="col-lg-6 wow fadeIn" data-wow-delay=".3s">
                            <div className="p-3 h-100 rounded contact-map">
                                <iframe className="rounded w-100 h-100" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d775.3190790402479!2d-77.47293563036395!3d38.98618964066927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89b63f4d6e2e09d5%3A0x4a0063051344df0f!2s44330%20Mercure%20Cir%20%23144%2C%20Sterling%2C%20VA%2020166%2C%20USA!5e0!3m2!1sen!2sin!4v1730339220582!5m2!1sen!2sin" width="600" height="450" style={{"border":"0"}} allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
                            </div>
                        </div>
                        <div className="col-lg-6 wow fadeIn" data-wow-delay=".5s">
                            <div className="p-3 rounded contact-form">
                                <form id="contactForm" action="sendEmail.php" method="post">
                                    <div className="mb-4">
                                        <input type="text" id="name" className="form-control border-0 py-3" name="name" autocomplete="name" placeholder="Your Name" />
                                    </div>
                                    <div className="mb-4">
                                        <input type="email" id="email" className="form-control border-0 py-3" name="email" autocomplete="email" placeholder="Your Email" />
                                    </div>
                                    <div className="mb-4">
                                        <textarea id="message" className="w-100 form-control border-0 py-3" rows="6" cols="10" name="message" placeholder="Message"></textarea>
                                    </div>
                                    <div className="text-start">
                                        <button className="btn bg-secondary text-white py-3 px-5" type="submit">Send Message</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div> 
        </div>
        {/*  Contact End  */}


        
        </>
    );
}

