import { Link, NavLink } from "react-router-dom";

const PORTAL_LOGIN_URL =
    import.meta.env.VITE_PORTAL_URL ||
    (import.meta.env.PROD ? "/portal/login" : "http://localhost:5173/login");

export default function PageHeader({ title, bgClass }) {
    return (
        <div className={`container-fluid page-header ${bgClass}`}>
            <div className="container-fluid">
                <div className="container">
                    <nav className="navbar navbar-dark navbar-expand-lg py-0">
                        <Link to="/" className="navbar-brand">
                            <img
                                src="/img/logos/logo-white.svg"
                                className="brand-logo-mark"
                                alt="Solvency Inc Logo"
                            />
                            <span className="brand-wordmark">Solvency Inc.</span>
                        </Link>
                        <button
                            type="button"
                            className="navbar-toggler me-0"
                            data-bs-toggle="collapse"
                            data-bs-target="#navbarCollapse"
                            aria-label="Toggle navigation"
                        >
                            <span className="navbar-toggler-icon"></span>
                        </button>
                        <div className="collapse navbar-collapse bg-transparent" id="navbarCollapse">
                            <div className="navbar-nav ms-auto mx-xl-auto p-0">
                                <NavLink to="/" end className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>Home</NavLink>
                                <NavLink to="/about" className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>About</NavLink>
                                <NavLink to="/services" className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>Services</NavLink>
                                <NavLink to="/products" className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>Products</NavLink>
                                <NavLink to="/careers" className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>Careers</NavLink>
                                <NavLink to="/contact" className={({ isActive }) => `nav-item nav-link${isActive ? " active" : ""}`}>Contact</NavLink>
                            </div>
                            <ul className="navbar-nav ms-auto p-0">
                                <li className="nav-item my-2 my-lg-0">
                                    <a
                                        href={PORTAL_LOGIN_URL}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="nav-link emp-login"
                                    >
                                        Login
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </div>
            <div className="container text-center page-header-content">
                <h1 className="display-2 text-white mb-0 animated slideInDown">{title}</h1>
            </div>
        </div>
    );
}
