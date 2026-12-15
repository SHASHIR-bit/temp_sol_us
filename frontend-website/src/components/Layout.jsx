import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Footer from "./Footer";

export default function Layout() {
    const { pathname } = useLocation();
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 380);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <>
            <main>
                <Outlet />
            </main>
            <Footer />
            {showTop && (
                <button
                    type="button"
                    className="kf-scroll-top"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="Back to top"
                >
                    <i className="fa fa-arrow-up"></i>
                </button>
            )}
        </>
    );
}
