import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import DataPipelineGraphic from '../components/DataPipelineGraphic';
import { SNOWFLAKE_PIPELINE } from '../data/companyInfo';

export default function Products() {
    const [activeStageIdx, setActiveStageIdx] = useState(0);

    return (
        <>
            <PageHeader
                eyebrow="Data & AI Platform"
                title="Snowflake AI & ML Data Platform"
                subtitle="Driving OEM data excellence with AWS S3, SQS, Snowpipes, and Snowpark predictive intelligence."
                bgClass="snowflake-bg"
            />

            <section className="section-band-dark">
                <div className="container">
                    <div className="row g-4 align-items-end mb-4">
                        <div className="col-lg-8">
                            <span className="section-eyebrow">Interactive Solution Studio</span>
                            <h2 className="section-heading mb-2">
                                End-to-End OEM Data Ingestion &amp; Predictive <span className="kf-serif">AI</span> Architecture
                            </h2>
                            <p className="mb-0" style={{ color: 'rgba(226, 232, 240, 0.85)', fontSize: '15px', lineHeight: 1.65 }}>
                                Our platform pairs Amazon S3 and Amazon SQS event messaging with Snowflake Snowstage, automated Snowpipes, and Snowpark (PySpark) preprocessing—enforcing strict data governance and quality checks prior to machine learning prediction.
                            </p>
                        </div>
                        <div className="col-lg-4 text-lg-end">
                            <Link to="/contact" className="consult-btn-primary">
                                Request Architecture Brief →
                            </Link>
                        </div>
                    </div>

                    <DataPipelineGraphic activeStageIdx={activeStageIdx} onSelectStage={setActiveStageIdx} />
                </div>
            </section>

            <section className="section-band bg-white">
                <div className="container">
                    <div className="row g-4 g-lg-5 align-items-center">
                        <div className="col-lg-5">
                            <div className="row g-3">
                                <div className="col-6 col-lg-12">
                                    <div className="p-4 rounded-4 border bg-light text-center">
                                        <img src="img/snowflake.png" alt="Snowflake Data Cloud" style={{ height: '70px', objectFit: 'contain' }} />
                                    </div>
                                </div>
                                <div className="col-6 col-lg-12">
                                    <div className="p-4 rounded-4 border bg-light text-center">
                                        <img src="img/awss3.png" alt="Amazon S3 Storage" style={{ height: '70px', objectFit: 'contain' }} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-7">
                            <span className="section-eyebrow">Execution Breakdown</span>
                            <h2 className="section-heading mb-4">Four-Stage Governed Data Flow</h2>
                            <div className="row g-3">
                                {SNOWFLAKE_PIPELINE.map((item) => (
                                    <div key={item.step} className="col-md-6">
                                        <div className="p-4 rounded-4 h-100 border" style={{ background: '#f8fafc' }}>
                                            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1b3df5', letterSpacing: '0.12em' }}>STAGE {item.step}</div>
                                            <h5 className="text-dark fw-bold mt-2 mb-2" style={{ fontSize: '16px' }}>{item.title}</h5>
                                            <p className="mb-0 text-secondary" style={{ fontSize: '13.5px', lineHeight: 1.6 }}>{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
