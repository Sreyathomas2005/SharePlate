import { Link } from "react-router-dom";
import { Leaf, Menu, ArrowUpRight } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <span className="logo-icon"><Leaf size={22} /></span>
        <span>share<span className="logo-light">plate</span></span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        <Menu size={24} />
      </button>

      <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
        <a href="#impact" onClick={() => setMenuOpen(false)}>Our impact</a>
        <a href="#about" onClick={() => setMenuOpen(false)}>About us</a>
        <Link to="/login" className="nav-login">Log in</Link>
        <Link to="/register" className="nav-button">
          Get started <ArrowUpRight size={16} />
        </Link>
      </div>
    </nav>
  );
}