import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function Services() {
    return (
        <>
            <PageHeader title="Services" bgClass="services-bg" />

            {/* Services Start */}
            <section className="section-services">
                <div className="container">
                    <div className="row justify-content-center text-center">
                        <div className="col-md-10 col-lg-8">
                            <div className="header-section service-title">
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
                                    <span className="icon"><i className="fab fa-artstation"></i></span>
                                    <h3 className="title">Software Development</h3>
                                    <p className="description">We design, engineer, and maintain resilient enterprise software applications and systems integrations tailored to complex operational workflows and business objectives.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fas fa-chart-pie"></i></span>
                                    <h3 className="title">Software Quality Testing</h3>
                                    <p className="description">Solvency Inc is dedicated to the provision of software Quality Assurance (QA) services, meticulously ensuring the reliability and performance of every software product. With a keen focus on quality, we consistently deliver high-quality software solutions.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <div className="single-service">
                                <div className="content">
                                    <span className="icon"><i className="fa fa-cloud"></i></span>
                                    <h3 className="title">Cloud Development</h3>
                                    <p className="description">Cloud storage is a way of effectively utilizing modern cloud data storage technology and distributed infrastructure so enterprise workloads remain scalable and highly available.</p>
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
                                    <span className="icon"><i className="fas fa-business-time"></i></span>
                                    <h3 className="title">Business Process Outsourcing</h3>
                                    <p className="description">Solvency Inc is a leading provider of Business Process Outsourcing (BPO) focusing on the complex, voice and non-voice based segment of customer-care services.</p>
                                </div>
                                <span className="circle-before"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* Services End */}
        </>
    );
}
