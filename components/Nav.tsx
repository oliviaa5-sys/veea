"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "./Logo";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const close = () => setOpen(false);
  useEffect(()=>{if(location.hash.startsWith("#workspace/contributor"))location.replace("/contributor")},[]);

  // While the mobile menu is open: Escape or a tap outside it closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header className="nav" ref={header}>
      <div className="wrap navinner">
        <a className="logo" href="/" aria-label="VEEA home">
          <LogoMark />
          VEEA<span style={{ color: "#6650e1" }}>.</span>
        </a>
        <button
          className="menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="navlinks"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "×" : "☰"}
        </button>
        <nav id="navlinks" className={open ? "navlinks open" : "navlinks"} aria-label="Main navigation">
          <a href="/opportunities" onClick={close}>Opportunities</a>
          <a href="/#talent" onClick={close}>How it works</a>
          <a href="/faq" onClick={close}>Contributor FAQ</a>
          <a href="/#services" onClick={close}>For businesses</a>
        </nav>
        <a className="btn btn-dark sign" href="/contributor">Contributor sign in</a>
      </div>
    </header>
  );
}
