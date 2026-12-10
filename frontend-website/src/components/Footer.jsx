import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <div className="container-fluid footer bg-dark wow fadeIn" data-wow-delay=".3s">
            <div className="container pt-5 pb-4">
                <div className="row g-5 justify-content-center">
                    <div className="col-lg-3 col-md-4">
                        <Link to="/">
                            <h1 className="text-white fw-bold d-block">Solvency Inc</h1>
                        </Link>
                        <p className="mt-4 text-light">Empowering Success: Solvency Inc's Vision for IT Innovation</p>
                        <div className="d-flex hightech-link">
                            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="btn-light nav-fill btn btn-square rounded-circle me-0"><i className="fab fa-linkedin-in text-primary"></i></a>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-4">
                        <h3 className="h3 text-secondary">Short Link</h3>
                        <div className="mt-4 d-flex flex-column short-link">
                            <Link to="/about" className="mb-2 text-white"><i className="fas fa-angle-right text-secondary me-2"></i>About us</Link>
                            <Link to="/contact" className="mb-2 text-white"><i className="fas fa-angle-right text-secondary me-2"></i>Contact us</Link>
                            <Link to="/services" className="mb-2 text-white"><i className="fas fa-angle-right text-secondary me-2"></i>Our Services</Link>
                            <Link to="/products" className="mb-2 text-white"><i className="fas fa-angle-right text-secondary me-2"></i>Our Products</Link>
                            <Link to="/careers" className="mb-2 text-white"><i className="fas fa-angle-right text-secondary me-2"></i>Careers</Link>
                        </div>
                    </div>
                    <div className="col-lg-3 col-md-4">
                        <h3 className="h3 text-secondary">Contact Us</h3>
                        <div className="text-white mt-4 d-flex flex-column contact-link">
                            <a href="https://maps.app.goo.gl/C7zyko2EVNzLsrRd8" target="_blank" rel="noreferrer" className="pb-3 text-light border-bottom border-primary"><i className="fas fa-map-marker-alt text-secondary me-2"></i> 44330 Mercure Cir,ste 144 Sterling,VA-20166-USA</a>
                            <a href="tel:+12029824237" className="py-3 text-light border-bottom border-primary"><i className="fas fa-phone-alt text-secondary me-2"></i> +1 2029824237</a>
                            <a href="mailto:info@solvency.us" className="py-3 text-light border-bottom border-primary"><i className="fas fa-envelope text-secondary me-2"></i> info@solvency.us</a>
                        </div>
                    </div>
                </div>
                <hr className="text-light mt-5 mb-4" />
                <div className="">
                    <div className="text-center">
                    </div>
                </div>
            </div>
        </div>
    );
}
