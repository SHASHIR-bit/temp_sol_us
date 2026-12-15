export default function CapabilityVisual({ code }) {
    if (code === '01') {
        return (
            <svg viewBox="0 0 180 48" width="180" height="48" aria-hidden="true" className="kf-cap-svg">
                <path d="M 8 36 C 34 36, 42 14, 70 18 C 98 22, 108 8, 138 12 C 154 14, 164 20, 174 10" fill="none" stroke="#1b3df5" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="70" cy="18" r="4" fill="#1b3df5" />
                <circle cx="138" cy="12" r="4" fill="#0ea5e9" />
                <circle cx="174" cy="10" r="4.5" fill="#f59e0b" />
            </svg>
        );
    }

    if (code === '02' || code === '03') {
        return (
            <svg viewBox="0 0 180 48" width="180" height="48" aria-hidden="true" className="kf-cap-svg">
                <rect x="6" y="10" width="38" height="28" rx="6" fill="rgba(27,61,245,0.12)" stroke="#1b3df5" strokeWidth="1.6" />
                <rect x="70" y="6" width="42" height="36" rx="6" fill="rgba(14,165,233,0.12)" stroke="#0ea5e9" strokeWidth="1.6" />
                <rect x="136" y="12" width="38" height="24" rx="6" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" strokeWidth="1.6" />
                <line x1="44" y1="24" x2="70" y2="24" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="112" y1="24" x2="136" y2="24" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
        );
    }

    if (code === '04' || code === '05') {
        return (
            <svg viewBox="0 0 180 48" width="180" height="48" aria-hidden="true" className="kf-cap-svg">
                {[18, 42, 66, 90, 114, 138, 162].map((x, idx) => (
                    <rect
                        key={x}
                        x={x - 6}
                        y={idx % 2 === 0 ? 12 : 20}
                        width="12"
                        height={idx % 2 === 0 ? 28 : 20}
                        rx="3"
                        fill={idx === 4 ? '#1b3df5' : 'rgba(27, 61, 245, 0.25)'}
                    />
                ))}
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 180 48" width="180" height="48" aria-hidden="true" className="kf-cap-svg">
            <path d="M 16 24 Q 90 4 164 24" fill="none" stroke="#1b3df5" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="16" cy="24" r="5" fill="#1b3df5" />
            <circle cx="90" cy="14" r="5" fill="#0ea5e9" />
            <circle cx="164" cy="24" r="5" fill="#f59e0b" />
        </svg>
    );
}
