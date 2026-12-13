import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="navbar">
            <div className="navbar-container">

                <Link to="/" className="logo">
                    The Scattered Pearls
                </Link>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/quran">Quran</Link>
                    <Link to="/about">About</Link>
                </div>

            </div>
        </nav>
    );
}

export default Navbar;