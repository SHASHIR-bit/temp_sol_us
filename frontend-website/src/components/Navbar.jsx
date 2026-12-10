import { Link } from "react-router-dom";

export default function Navbar() {
    return (
        <div className="container-fluid bg-nav">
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
                            <Link to="/" className="nav-item nav-link">Home</Link>
                            <Link to="/about" className="nav-item nav-link">About</Link>
                            <Link to="/services" className="nav-item nav-link">Services</Link>
                            <Link to="/products" className="nav-item nav-link">Products</Link>
                            <Link to="/careers" className="nav-item nav-link">Careers</Link>
                            <Link to="/contact" className="nav-item nav-link">Contact</Link>
                        </div>
                        <ul className="navbar-nav ms-auto p-0">
                            <li className="nav-item">
                                <a href={import.meta.env.VITE_PORTAL_URL || (import.meta.env.PROD ? "/portal/login" : "http://localhost:5173/login")} target="_blank" rel="noreferrer" className="nav-link text-white hover:text-[#F7931E]">Login</a>
                            </li>
                        </ul>
                    </div>
                </nav>
            </div>
        </div>
    );
}
// Login update pending
