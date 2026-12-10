import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function Careers() {
    return (
        <>
            <PageHeader title="Careers" bgClass="career-bg" />

            {/*  Whowe Start  */}
            <div className="container-fluid py-5 my-5">
                <div className="container py-5">
                    <div className="row g-5">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".5s">
                            <h5 className="text-primary">Careers</h5>
                            <h1 className="mb-4">Join Solvency Inc and Shape the Future of Employment</h1>
                            <p>Take the next step in your career journey by joining Solvency Inc, where you can play a pivotal role in shaping the future of employment. Explore our diverse and exciting career opportunities, and become part of our talented and passionate team dedicated to achieving our mission of driving innovation and excellence in the IT industry. Join us in making a difference and unlocking new possibilities in your professional growth.</p>
                            <div className="d-flex align-items-center mt-4">
                                <Link to="/careers/jobs" className="btn btn-about btn1c rounded-pill px-5 py-3">View Open Positions</Link>
                            </div>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="h-100 about-div position-relative">
                                <img src="img/careers1.jpg" className="img-fluid w-75 rounded" alt="" style={{"marginBottom":"25%"}} />
                                <div className="position-absolute w-75" style={{"top":"25%","left":"25%"}}>
                                    <img src="img/careers2.jpg" className="img-fluid w-100 rounded" alt="" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/*  Whowe End  */}

            {/* Professional Opportunities Section */}
            <div className="container-fluid container position-relative half-fluid">
                <div className="container">
                    <div className="row">
                        {/*  Image  */}
                        <div className="col-lg-6 position-lg-absolute left-half h-100">
                            <div className="image"></div>
                        </div>
                        {/*  Text  */}
                        <div className="col-lg-6 offset-lg-6 py-5 ps-lg-5">
                            <h1>Professional opportunities</h1>
                            <h5 className="text-muted pb-3"><i>With state-of-the-art resources and Fortune 100 clients, every day is an opportunity to innovate, build new capabilities, new relationships, new processes, and new value.</i></h5>
                            <p>Check out our current opportunities:</p>
                            <ul style={{"listStyleType":"square"}}>
                                <li>Software Engineer</li>
                                <li>Business Analyst</li>
                                <li>Full Stack development (node js/java)</li>
                                <li>Data Engineer</li>
                                <li>Data Analyst</li>
                                <li>Big Data</li>
                                <li>Front end Engineer</li>
                                <li>aws/azure cloud computing</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
