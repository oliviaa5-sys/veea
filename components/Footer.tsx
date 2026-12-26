import FooterBackground from "./FooterBackground";
import { LogoMark } from "./Logo";
import Year from "./Year";

export default function Footer() {
  return (
    <footer className="footer">
      <FooterBackground />
      <div className="wrap">
        <div className="footer-top">
          <div>
            <a className="logo" href="/" aria-label="Mauliv home">
              <LogoMark light />
              Mauliv<span style={{ color: "#b9a9ff" }}>.</span>
            </a>
            <p>Human intelligence for better AI.</p>
          </div>
          <nav className="footer-links" aria-label="Footer">
            <a href="/opportunities">Opportunities</a>
            <a href="/company">About us</a>
            <a href="/security">Security</a>
            <a href="/faq">FAQ</a>
            <a href="/contact">Get in touch</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© <Year /> Mauliv. All rights reserved.</span>
          <span>AI data services · Human-in-the-loop evaluation</span>
          <span className="footer-legal">
            <a href="/terms">Terms of Service</a>
            <a href="/privacy">Privacy Policy</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
