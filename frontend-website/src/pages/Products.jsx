import React from 'react';
import PageHeader from '../components/PageHeader';

export default function Products() {
    return (
        <>
            <PageHeader title="A Machine Learning/ AI Data Platform in Snowflake" bgClass="snowflake-bg" />

            {/*  Start  */}
            <div className="container-fluid pb-5 my-4">
                <div className="container py-5">
                    <div className="g-8">
                        <div className="wow fadeIn" data-wow-delay=".5s">
                            <h5 className="text-primary">Product/AI/ML Data Platform in Snowflake</h5>
                            <h1 className="mb-4">Driving OEM Data Excellence: Solvency's Tailored Solutions for Machine Learning/ AI Data Platforms</h1>
                            <p>Our data ingestion process leverages a combination of AWS and Snowflake technologies. Data from various OEM sources will be uploaded to Amazon S3 buckets. Upon arrival, Amazon SQS (Simple Queue Service) will act as a message queue, triggering the transfer of files to Snowflake. Within Snowflake, data will be staged using Snowstage and automatically ingested through a data ingestion layer. This layer includes data pipelines (Snowpipes) designed by our solvency team, who are data domain experts.</p>
                            <p className="mb-4">The solvency team will ensure adherence to data quality metrics throughout the process, from the initial staging phase to the final steps within the data pipeline. This includes implementing data quality checks defined by our solvency experts and upholding data governance and data security practices. Cleansed data will then be stored in Snowflake, readily accessible to solvency data analysts and scientists for advanced business predictions.</p>
                            <p className="mb-4">Furthermore, professional data pre-processing techniques will be employed throughout the process using Snowpark (Snowflake's PySpark integration). This prepares the data for the application of machine learning algorithms and AI models, ultimately generating the desired predictions.</p>
                            <p className="mb-4">A visual representation of the complete end-to-end data flow is provided in the following figure.</p>
                        </div>
                        <div className="architecture-img my-2">
                            <img src="img/ml-use-case.jpg" className="rounded" alt="general data Architecture" />
                        </div>
                    </div>
                </div>
            </div>
            {/*  End  */}

            {/*  Whatwe Start  */}
            <div className="container-fluid">
                <div className="container pb-5">
                    <div className="row g-5">
                        <div className="col-lg-5 col-md-6 col-sm-12 wow fadeIn mb-5 pb-5" data-wow-delay=".3s">
                            <div className="h-100 align-self-center mt-5 about-div position-relative">
                                <img src="img/snowflake.png" className="img-fluid w-75 rounded" alt="" />
                                <div className="position-absolute w-75" style={{"top":"35%","left":"25%","marginBottom":"25%"}}>
                                    <img src="img/awss3.png" className="img-fluid w-100 rounded" alt="" />
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-7 col-md-6 col-sm-12 wow fadeIn" data-wow-delay=".5s">
                            <div className="wow fadeIn" data-wow-delay=".5s">
                                <h5 className="mt-4">The below steps outline the data flow process for ingesting and transforming data from various OEM sources for use in solvency analytics. Snowflake and AWS services will be utilized to ensure a secure, efficient, and data-quality-focused pipeline.</h5>
                            </div>
                            <ul className="list-disc list-inside">
                                <li className="mx-8"><strong>Data Collection and Staging:</strong> Data will be collected from various OEM sources. And Collected data will be uploaded to designated Amazon S3 buckets.</li>
                                <li className="my-4 mx-8"><strong>Data Transfer and Staging in Snowflake:</strong> Upon arrival in S3 buckets, Amazon SQS (Simple Queue Service) will act as a message queue, notifying Snowflake of new data availability. And Snowflake's Snowstage service will be used to temporarily store the incoming data.</li>
                                <li className="my-4 mx-8"><strong>Data Ingestion and Transformation:</strong> A dedicated data ingestion layer will be created within Snowflake. This layer will include data pipelines (Snowpipes) designed by the solvency team. And The solvency team, with their expertise in the data domain, will ensure adherence to pre-defined data quality metrics throughout the ingestion process. This includes implementing data quality checks and upholding data governance and data security practices. And Using Snowpark (Snowflake's PySpark integration), the data will undergo professional pre-processing techniques to prepare it for further analysis.</li>
                                <li className="mx-8"><strong>Data Storage and Utilization:</strong> Cleansed and transformed data will be stored in Snowflake tables, readily accessible to solvency data analysts and scientists. And With access to high-quality data, solvency data analysts and scientists can leverage machine learning algorithms and AI models to generate valuable business predictions.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            {/*  Whatwe End  */}
        </>
    );
}
