"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { COMPANY_URL } from "@/lib/site";
import { LogoMark } from "./Logo";

const LINKS = [
  ["Our focus", "#focus"],
  ["Research", "#research"],
  ["About us", COMPANY_URL],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="nav" ref={header}>
      <div className="wrap navinner">
        <a className="logo" href="#home" aria-label="Mauliv Health home">
          <LogoMark />
          Mauliv<span className="dot">.</span>
        </a>
        <nav id="navlinks" className={open ? "navlinks open" : "navlinks"} aria-label="Main navigation">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={close}>{label}</a>
          ))}
        </nav>
        <a className="btn btn-dark sign" href="mailto:hello@mauliv.com">Get in touch</a>
        <button
          className="menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="navlinks"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
