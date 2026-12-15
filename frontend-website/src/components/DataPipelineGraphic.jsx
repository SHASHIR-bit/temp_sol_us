import { useState } from 'react';
import { SNOWFLAKE_PIPELINE } from '../data/companyInfo';

export default function DataPipelineGraphic({ activeStageIdx, onSelectStage }) {
    const [viewMode, setViewMode] = useState('interactive'); // 'interactive' | 'blueprint'
    const activeStage = SNOWFLAKE_PIPELINE[activeStageIdx] || SNOWFLAKE_PIPELINE[0];

    return (
        <div className="kf-pipeline-studio">
            {/* Top Mode Switcher */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
                <div className="d-flex align-items-center gap-2">
                    <span className="kf-live-dot" />
                    <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#93c5fd' }}>
                        AWS S3 → SQS → Snowflake ML Pipeline
                    </span>
                </div>
                <div className="kf-studio-toggle" role="tablist" aria-label="Architecture view mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'interactive'}
                        className={`kf-studio-tab ${viewMode === 'interactive' ? 'active' : ''}`}
                        onClick={() => setViewMode('interactive')}
                    >
                        Interactive Diagram
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'blueprint'}
                        className={`kf-studio-tab ${viewMode === 'blueprint' ? 'active' : ''}`}
                        onClick={() => setViewMode('blueprint')}
                    >
                        Official Blueprint
                    </button>
                </div>
            </div>

            {viewMode === 'interactive' ? (
                <div>
                    {/* Cloud Ecosystem Header Strip */}
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
                        <div className="d-flex align-items-center gap-2">
                            <span className="kf-tech-chip bg-white">
                                <img src="/img/awss3.png" alt="Amazon S3" style={{ height: '20px', objectFit: 'contain' }} />
                            </span>
                            <span style={{ fontSize: '12px', color: 'rgba(203, 213, 225, 0.78)' }}>Amazon S3 &amp; SQS</span>
                        </div>
                        <div style={{ flex: 1, minWidth: '80px', maxWidth: '220px' }}>
                            <svg viewBox="0 0 220 20" width="100%" height="20" aria-hidden="true">
                                <line x1="4" y1="10" x2="216" y2="10" stroke="rgba(147,197,253,0.28)" strokeWidth="2" strokeDasharray="4 5" />
                                <line x1="4" y1="10" x2="216" y2="10" className="kf-flow-line" stroke="#38bdf8" strokeWidth="2" />
                                <circle r="3.5" fill="#fbbf24" cy="10">
                                    <animate attributeName="cx" from="8" to="212" dur="2.6s" repeatCount="indefinite" />
                                </circle>
                            </svg>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span className="kf-tech-chip bg-white">
                                <img src="/img/snowflake.png" alt="Snowflake" style={{ height: '20px', objectFit: 'contain' }} />
                            </span>
                            <span style={{ fontSize: '12px', color: 'rgba(203, 213, 225, 0.78)' }}>Snowpipe &amp; Snowpark ML</span>
                        </div>
                    </div>

                    {/* Interactive 4-Node Animated Pipeline Flow */}
                    <div className="kf-pipeline-grid">
                        {SNOWFLAKE_PIPELINE.map((stage, idx) => {
                            const isActive = idx === activeStageIdx;
                            const isPassed = idx <= activeStageIdx;
                            return (
                                <button
                                    key={stage.step}
                                    type="button"
                                    onClick={() => onSelectStage(idx)}
                                    className={`kf-node-box ${isActive ? 'active' : isPassed ? 'passed' : ''}`}
                                >
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <span className="kf-node-badge">STAGE {stage.step}</span>
                                        <span className={`kf-node-status ${isActive ? 'pulse' : ''}`} />
                                    </div>
                                    <div className="kf-node-title">{stage.title}</div>
                                    <div className="kf-node-sub">{stage.detail}</div>
                                </button>
                            );
                        })}
                    </div>

                    {/* SVG Connector Pulse Visualization Bar */}
                    <div className="my-3" aria-hidden="true">
                        <svg viewBox="0 0 600 42" width="100%" height="42">
                            <defs>
                                <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#1b3df5" />
                                    <stop offset="50%" stopColor="#0ea5e9" />
                                    <stop offset="100%" stopColor="#fbbf24" />
                                </linearGradient>
                            </defs>
                            <line x1="40" y1="21" x2="560" y2="21" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" strokeLinecap="round" />
                            <line
                                x1="40"
                                y1="21"
                                x2={40 + (activeStageIdx * 173.3)}
                                y2="21"
                                stroke="url(#pipeGrad)"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                style={{ transition: 'all 0.35s ease' }}
                            />
                            {[40, 213, 386, 560].map((cx, idx) => (
                                <g key={cx} style={{ cursor: 'pointer' }} onClick={() => onSelectStage(idx)}>
                                    <circle
                                        cx={cx}
                                        cy="21"
                                        r={idx === activeStageIdx ? 10 : 7}
                                        fill={idx <= activeStageIdx ? '#1b3df5' : '#0f2347'}
                                        stroke={idx === activeStageIdx ? '#fbbf24' : '#38bdf8'}
                                        strokeWidth="2.5"
                                        style={{ transition: 'all 0.25s ease' }}
                                    />
                                    <circle cx={cx} cy="21" r="3" fill="#ffffff" />
                                </g>
                            ))}
                        </svg>
                    </div>

                    {/* Selected Stage Detail Card */}
                    <div className="kf-stage-readout">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                            <div>
                                <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', color: '#fbbf24', textTransform: 'uppercase' }}>
                                    Active Stage {activeStage.step} Specification
                                </div>
                                <h5 className="text-white fw-bold mt-1 mb-1" style={{ fontSize: '17px' }}>{activeStage.title}</h5>
                                <p className="mb-0" style={{ fontSize: '13.5px', color: 'rgba(226, 232, 240, 0.86)', lineHeight: 1.58 }}>
                                    {activeStage.desc}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="rounded-3 bg-white p-3 text-center">
                    <img
                        src="/img/ml-use-case.jpg"
                        alt="Official Solvency AWS & Snowflake Architecture Blueprint"
                        style={{ width: '100%', maxHeight: '340px', objectFit: 'contain', display: 'block', margin: '0 auto' }}
                    />
                </div>
            )}
        </div>
    );
}
