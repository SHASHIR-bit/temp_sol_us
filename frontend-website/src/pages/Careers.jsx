import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { careersAPI } from '../services/api';

export default function Careers() {
    const [liveJobs, setLiveJobs] = useState([]);

    useEffect(() => {
        let mounted = true;
        careersAPI
            .getPublicJobs()
            .then((res) => {
                if (mounted && Array.isArray(res.data)) {
                    setLiveJobs(res.data);
                }
            })
            .catch(() => {
                // Keep static fallback practice list cleanly if backend is unreachable
            });
        return () => {
            mounted = false;
        };
    }, []);

    return (
        <>
            <PageHeader title="Careers" bgClass="career-bg" />

            {/* Careers Intro Start */}
            <div className="container-fluid py-5">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="text-primary">Careers</h5>
                            <h1 className="mb-4">Join Solvency Inc and Shape the Future of Employment</h1>
                            <p className="mb-4">
                                Take the next step in your career journey by joining Solvency Inc, where you can play a pivotal role in shaping the future of employment. Explore our diverse and exciting career opportunities, and become part of our talented and passionate team dedicated to achieving our mission of driving innovation and excellence in the IT industry. Join us in making a difference and unlocking new possibilities in your professional growth.
                            </p>
                            <Link to="/careers/jobs" className="btn btn-about btn1c rounded-pill px-5 py-3">
                                View Open Positions
                            </Link>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="about-div">
                                <img src="/img/careers1.jpg" className="img-fluid rounded stack-primary" alt="Careers at Solvency" />
                                <div className="stack-secondary-wrap">
                                    <img src="/img/careers2.jpg" className="img-fluid rounded" alt="Solvency Workplace Culture" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Careers Intro End */}

            {/* Professional Opportunities Section Start */}
            <div className="container-fluid py-5 bg-light">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-6 wow fadeIn" data-wow-delay=".2s">
                            <img src="/img/careers5.jpg" className="careers-split-img" alt="Professional Opportunities at Solvency" />
                        </div>
                        <div className="col-lg-6 wow fadeIn" data-wow-delay=".3s">
                            <h1 className="mb-3">Professional opportunities</h1>
                            <h5 className="text-muted pb-3 fw-normal fst-italic">
                                With state-of-the-art resources and Fortune 100 clients, every day is an opportunity to innovate, build new capabilities, new relationships, new processes, and new value.
                            </h5>
                            <p className="fw-semibold text-dark mb-2">
                                {liveJobs.length > 0 ? 'Current Open Roles (click any role to view full JD):' : 'Check out our current opportunities:'}
                            </p>
                            {liveJobs.length > 0 ? (
                                <div className="d-flex flex-column gap-2 mb-4">
                                    {liveJobs.slice(0, 6).map((job) => (
                                        <Link
                                            key={job._id}
                                            to={`/careers/jobs/${job._id}`}
                                            className="careers-inline-role-link"
                                        >
                                            <div>
                                                <div className="fw-bold text-dark">{job.title}</div>
                                                <div className="small text-muted">
                                                    {[job.department, job.location, job.employmentType].filter(Boolean).join(' • ')}
                                                </div>
                                            </div>
                                            <i className="fas fa-arrow-right text-secondary" aria-hidden="true"></i>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <ul className="mb-4" style={{ listStyleType: 'square' }}>
                                    <li className="mb-1">Software Engineer</li>
                                    <li className="mb-1">Business Analyst</li>
                                    <li className="mb-1">Full Stack development (node js/java)</li>
                                    <li className="mb-1">Data Engineer</li>
                                    <li className="mb-1">Data Analyst</li>
                                    <li className="mb-1">Big Data</li>
                                    <li className="mb-1">Front end Engineer</li>
                                    <li className="mb-1">aws/azure cloud computing</li>
                                </ul>
                            )}
                            <Link to="/careers/jobs" className="btn btn-primary rounded-pill px-4 py-2">
                                Browse Live Openings
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            {/* Professional Opportunities Section End */}
        </>
    );
}
