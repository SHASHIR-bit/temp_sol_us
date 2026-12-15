import Navbar from "./Navbar";

export default function PageHeader({ title, bgClass, subtitle, eyebrow = "Solvency Inc." }) {
    return (
        <header className={`container-fluid page-header px-0 ${bgClass}`}>
            <Navbar embedded />
            <div className="container page-header-inner">
                <div style={{ maxWidth: '760px' }}>
                    <span className="page-header-eyebrow">{eyebrow}</span>
                    <h1 className="page-header-title text-white mb-0">{title}</h1>
                    {subtitle && <p className="page-header-sub mb-0 mt-2">{subtitle}</p>}
                </div>
            </div>
        </header>
    );
}
