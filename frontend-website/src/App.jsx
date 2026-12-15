import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Products from "./pages/Products";
import Careers from "./pages/Careers";
import JobListings from "./pages/JobListings";
import JobApplicationFlow from "./pages/JobApplicationFlow";
import Contact from "./pages/Contact";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="about" element={<About />} />
                    <Route path="services" element={<Services />} />
                    <Route path="products" element={<Products />} />
                    <Route path="careers" element={<Careers />} />
                    <Route path="contact" element={<Contact />} />
                </Route>
                {/* These pages manage their own Navbar/Footer via PageHeader */}
                <Route path="/careers/jobs" element={<JobListings />} />
                <Route path="/careers/:jobId/apply" element={<JobApplicationFlow />} />
            </Routes>
        </Router>
    );
}

export default App;
