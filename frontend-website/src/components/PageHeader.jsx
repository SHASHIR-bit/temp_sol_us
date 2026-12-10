import { Link, NavLink } from "react-router-dom";

export default function PageHeader({ title, bgClass }) {
    return (
        <div className={`container-fluid page-header ${bgClass}`}>
            <div className="container-fluid">
                <div className="container">
                    <nav className="navbar navbar-dark navbar-expand-lg py-0">
                        <Link to="/" className="navbar-brand">
                            <img src="/img/silver-s.gif" className="silver-logo img-fluid rounded-circle" alt="Solvency Inc Logo" />
                        </Link>
                        <button type="button" className="navbar-toggler me-0" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
                            <span className="navbar-toggler-icon"></span>
                        </button>
                        <div className="collapse navbar-collapse bg-transparent" id="navbarCollapse">
                            <div className="navbar-nav ms-auto mx-xl-auto p-0">
                                <NavLink to="/" end className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>Home</NavLink>
                                <NavLink to="/about" className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>About</NavLink>
                                <NavLink to="/services" className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>Services</NavLink>
                                <NavLink to="/products" className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>Products</NavLink>
                                <NavLink to="/careers" className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>Careers</NavLink>
                                <NavLink to="/contact" className={({ isActive }) => `nav-item nav-link${isActive ? " active text-secondary" : ""}`}>Contact</NavLink>
                            </div>
                            <ul className="navbar-nav ms-auto p-0">
                                <li className="nav-item">
                                    <a href={import.meta.env.VITE_PORTAL_URL || (import.meta.env.PROD ? "/portal/login" : "http://localhost:5173/login")} target="_blank" rel="noreferrer" className="nav-link text-white">Login</a>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </div>
            <div className="container text-center py-5">
                <h1 className="display-2 text-white mb-4 animated slideInDown">{title}</h1>
            </div>
        </div>
    );
}
