
import { Leaf, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="logo footer-logo">
            <span className="logo-icon"><Leaf size={22} /></span>
            <span>share<span className="logo-light">plate</span></span>
          </div>
          <p>
            Good food deserves a second chance.
            Together, let's make every meal count.
          </p>
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          <a href="#how-it-works">How it works</a>
          <a href="#impact">Our impact</a>
          <a href="#about">About us</a>
        </div>

        <div className="footer-column">
          <h4>Get involved</h4>
          <a href="/register">Become a donor</a>
          <a href="/register">Join as an NGO</a>
          <a href="/register">Volunteer</a>
        </div>

        <div className="footer-column">
          <h4>Connect</h4>
          <a href="mailto:hello@shareplate.com">
            <Mail size={15} /> Email us
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 SharePlate. All rights reserved.</span>
        <span>Made with care for a better tomorrow.</span>
      </div>
    </footer>
  );
}
