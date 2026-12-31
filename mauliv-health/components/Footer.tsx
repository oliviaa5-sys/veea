import { COMPANY_URL } from "@/lib/site";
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
            <a className="logo" href="#home" aria-label="Mauliv Health home">
              <LogoMark light />
              Mauliv<span className="dot">.</span>
            </a>
            <p>Healthcare intelligence and medical research.</p>
          </div>
          <nav className="footer-links" aria-label="Footer">
            <a href="#focus">Our focus</a>
            <a href="#research">Research</a>
            <a href={COMPANY_URL}>About us</a>
            <a href="mailto:hello@mauliv.com">Get in touch</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© <Year /> Mauliv. All rights reserved.</span>
          <span>Healthcare intelligence · Medical research technology</span>
        </div>
      </div>
    </footer>
  );
}
