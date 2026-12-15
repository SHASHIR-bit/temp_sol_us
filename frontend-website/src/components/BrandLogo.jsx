import { useState } from "react";
import { Link } from "react-router-dom";
import BrandSymbol3D from "./BrandSymbol3D";

export default function BrandLogo() {
    const [hovered, setHovered] = useState(false);

    return (
        <Link
            to="/"
            className="navbar-brand"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <BrandSymbol3D hovered={hovered} />
            <span className="brand-wordmark">
                <span className="brand-wordmark-main">Solvency</span>
                <span className="brand-wordmark-inc">Inc.</span>
            </span>
        </Link>
    );
}
