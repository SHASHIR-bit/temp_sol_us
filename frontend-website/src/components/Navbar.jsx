import SiteNavbar from "./SiteNavbar";

export default function Navbar({ transparent = false }) {
    return (
        <div className={`container-fluid ${transparent ? "bg-nav-transparent" : "bg-nav"}`}>
            <SiteNavbar />
        </div>
    );
}
