import SiteNavbar from "./SiteNavbar";

export default function PageHeader({ title, bgClass }) {
    return (
        <div className={`container-fluid page-header ${bgClass}`}>
            <div className="container-fluid">
                <SiteNavbar />
            </div>
            <div className="container text-center page-header-content">
                <h1 className="display-2 text-white mb-0 animated slideInDown">{title}</h1>
            </div>
        </div>
    );
}
