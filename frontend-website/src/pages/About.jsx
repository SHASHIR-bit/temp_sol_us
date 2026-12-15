import React from 'react';
import PageHeader from '../components/PageHeader';

export default function About() {
    return (
        <>
            <PageHeader title="About Us" bgClass="about-bg" />

            {/* Who We Are Start */}
            <div className="container-fluid py-5">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="text-primary">Who We Are</h5>
                            <h1 className="mb-4">
                                Solvency Inc is a full-services Information Technology Company providing IT consulting and staffing services to Fortune 250+ organizations.
                            </h1>
                            <p>
                                As a process oriented organization we recognize that people are the key drivers in the IT business and by being people centric in our approach, we create a unique differentiator in harnessing the intellectual energies of the human mind to run your business and build 'best of breed' solutions for your enterprise.
                                Solvency Inc's reputation for tracking down these hard-to-find skills soon attracted the attention of many companies in the field and we began supplying candidates throughout large verticals.
                            </p>
                            <p className="mb-0">
                                At Solvency Inc, we're not just another Information Technology Company — we're a group of passionate individuals who understand that people are at the heart of the IT industry. We believe that by putting people first, we can create a unique advantage in providing top-notch IT consulting and staffing services to Fortune 250+ organizations. Solvency Inc isn't just about technology; it's about people, partnerships, and delivering high-quality solutions without the overhead of large consulting firms.
                            </p>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="about-div">
                                <img src="/img/whowe.jpg" className="img-fluid rounded stack-primary" alt="Who We Are - Solvency Team" />
                                <div className="stack-secondary-wrap">
                                    <img src="/img/whowe1.jpg" className="img-fluid rounded" alt="Who We Are - Consulting Expertise" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Who We Are End */}

            {/* What We Do Start */}
            <div className="container-fluid py-5 bg-light">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn order-2 order-md-1" data-wow-delay=".3s">
                            <div className="about-div">
                                <img src="/img/whatwe2.jpg" className="img-fluid rounded stack-primary" alt="What We Do - Engineering" />
                                <div className="stack-secondary-wrap">
                                    <img src="/img/whatwe1.jpg" className="img-fluid rounded" alt="What We Do - Systems Integration" />
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn order-1 order-md-2" data-wow-delay=".3s">
                            <h5 className="text-primary">Solvency Inc</h5>
                            <h1 className="mb-4">What We Do</h1>
                            <p>
                                Solvency Inc is an established resourcing expert in key technical industries including Information Technology, energy, chemicals, pharmaceuticals, rail, infrastructure, manufacturing, and telecommunications.
                            </p>
                            <p className="mb-0">
                                Solvency Inc. is an IT organization that offers a full range of IT services to its clients to maximize their ROI. It has an extensive background in a number of areas of IT consulting. Although our expertise crosses industry boundaries, most of our consulting work has been in the areas of Strategic Planning, Systems Integration, Project Management, Application Development, Software Development, Application Maintenance, IT Consulting, and Product Development.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            {/* What We Do End */}

            {/* Values & Vision Start */}
            <div className="container-fluid py-5">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="text-primary">Our Values &amp; Vision</h5>
                            <h1 className="mb-4">Our Values &amp; Vision</h1>
                            <ul className="ps-3 mb-0">
                                <li className="mb-3"><strong>Trust</strong> - We earn and value the trust that we receive from our customers and colleagues through our actions and we live up to the responsibility that comes with that trust.</li>
                                <li className="mb-3"><strong>Customer Satisfaction</strong> - We deliver solutions and services of superior quality that meet or exceed the expectations of our customers.</li>
                                <li className="mb-3"><strong>Teamwork</strong> - Teamwork is vital to reaching our potential. We align ourselves with the goals and objectives of the company, and we are committed to open and honest communications among ourselves, our customers and our partners.</li>
                                <li className="mb-3"><strong>Integrity</strong> - We conduct all business activities honestly, truthfully and ethically. We treat everyone with dignity and respect.</li>
                                <li className="mb-3"><strong>Leadership</strong> - We believe inspirational leadership brings excellence and continuous improvement. We demand that our leadership adds value to the solutions and services we deliver.</li>
                                <li className="mb-3"><strong>Commitment and Accountability</strong> - We believe in making commitments and being held accountable for fulfilling the commitments we make. We focus on results, not activities.</li>
                                <li className="mb-3"><strong>Success</strong> - We believe that the skills and talents of our employees are the lifeblood of our business success. We are totally committed to recognizing superior individual and team performance and assuring that business success brings with it the opportunity for personal and professional growth.</li>
                                <li className="mb-0"><strong>Innovation</strong> - We believe that innovation is the key to our success. We encourage and reward creative thinking and the development of new ideas and concepts.</li>
                            </ul>
                        </div>
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="about-div">
                                <img src="/img/mission.jpg" className="img-fluid rounded stack-primary" alt="Our Mission" />
                                <div className="stack-secondary-wrap">
                                    <img src="/img/vission.jpg" className="img-fluid rounded" alt="Our Vision" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Values & Vision End */}
        </>
    );
}
