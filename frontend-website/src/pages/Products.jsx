import React from 'react';
import PageHeader from '../components/PageHeader';

export default function Products() {
    return (
        <>
            <PageHeader title="A Machine Learning/ AI Data Platform in Snowflake" bgClass="snowflake-bg" />

            {/* Architecture Overview Start */}
            <div className="container-fluid py-5">
                <div className="container py-2">
                    <div className="wow fadeIn" data-wow-delay=".3s">
                        <h5 className="text-primary">Product/AI/ML Data Platform in Snowflake</h5>
                        <h1 className="mb-4">Driving OEM Data Excellence: Solvency's Tailored Solutions for Machine Learning/ AI Data Platforms</h1>
                        <p className="mb-3">
                            Our data ingestion process leverages a combination of AWS and Snowflake technologies. Data from various OEM sources will be uploaded to Amazon S3 buckets. Upon arrival, Amazon SQS (Simple Queue Service) will act as a message queue, triggering the transfer of files to Snowflake. Within Snowflake, data will be staged using Snowstage and automatically ingested through a data ingestion layer. This layer includes data pipelines (Snowpipes) designed by our solvency team, who are data domain experts.
                        </p>
                        <p className="mb-3">
                            The solvency team will ensure adherence to data quality metrics throughout the process, from the initial staging phase to the final steps within the data pipeline. This includes implementing data quality checks defined by our solvency experts and upholding data governance and data security practices. Cleansed data will then be stored in Snowflake, readily accessible to solvency data analysts and scientists for advanced business predictions.
                        </p>
                        <p className="mb-3">
                            Furthermore, professional data pre-processing techniques will be employed throughout the process using Snowpark (Snowflake's PySpark integration). This prepares the data for the application of machine learning algorithms and AI models, ultimately generating the desired predictions.
                        </p>
                        <p className="mb-4">
                            A visual representation of the complete end-to-end data flow is provided in the following figure.
                        </p>
                    </div>
                    <div className="architecture-img my-2 bg-white p-3 rounded">
                        <img src="/img/ml-use-case.jpg" className="img-fluid rounded" alt="General Data Architecture in Snowflake and AWS" />
                    </div>
                </div>
            </div>
            {/* Architecture Overview End */}

            {/* Pipeline Breakdown Start */}
            <div className="container-fluid py-5 bg-light">
                <div className="container py-2">
                    <div className="row g-5 align-items-center">
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <div className="d-flex flex-column gap-4">
                                <div className="bg-white rounded shadow-sm p-4 text-center border">
                                    <img
                                        src="/img/snowflake.png"
                                        className="img-fluid"
                                        style={{ maxHeight: '78px', width: 'auto', objectFit: 'contain' }}
                                        alt="Snowflake Data Cloud"
                                    />
                                </div>
                                <div className="bg-white rounded shadow-sm p-4 text-center border">
                                    <img
                                        src="/img/awss3.png"
                                        className="img-fluid"
                                        style={{ maxHeight: '110px', width: 'auto', objectFit: 'contain' }}
                                        alt="AWS S3 & Cloud Ingestion"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".3s">
                            <h5 className="mb-4">
                                The below steps outline the data flow process for ingesting and transforming data from various OEM sources for use in solvency analytics. Snowflake and AWS services will be utilized to ensure a secure, efficient, and data-quality-focused pipeline.
                            </h5>
                            <ul className="ps-3 mb-0">
                                <li className="mb-3">
                                    <strong>Data Collection and Staging:</strong> Data will be collected from various OEM sources, and collected data will be uploaded to designated Amazon S3 buckets.
                                </li>
                                <li className="mb-3">
                                    <strong>Data Transfer and Staging in Snowflake:</strong> Upon arrival in S3 buckets, Amazon SQS (Simple Queue Service) will act as a message queue, notifying Snowflake of new data availability, and Snowflake's Snowstage service will be used to temporarily store the incoming data.
                                </li>
                                <li className="mb-3">
                                    <strong>Data Ingestion and Transformation:</strong> A dedicated data ingestion layer will be created within Snowflake. This layer will include data pipelines (Snowpipes) designed by the solvency team. The solvency team, with their expertise in the data domain, will ensure adherence to pre-defined data quality metrics throughout the ingestion process — implementing data quality checks, upholding data governance and security practices, and using Snowpark (Snowflake's PySpark integration) for preprocessing ahead of downstream analysis.
                                </li>
                                <li className="mb-0">
                                    <strong>Data Storage and Utilization:</strong> Cleansed and transformed data will be stored in Snowflake tables, readily accessible to solvency data analysts and scientists to leverage machine learning algorithms and AI models for business predictions.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            {/* Pipeline Breakdown End */}
        </>
    );
}
