"use client";

import { useState } from "react";
import ModeLink from "./ModeLink";
import { LogoMark } from "./Logo";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="wrap navinner">
        <a className="logo" href="#home" aria-label="VEEA home">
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
          <a href="#services" onClick={close}>Solutions</a>
          <a href="#approach" onClick={close}>Our approach</a>
          <a href="#talent" onClick={close}>Join our network</a>
          <ModeLink className="btn btn-dark" mode="client" onClick={close}>
            Talk to us <span aria-hidden="true">↗</span>
          </ModeLink>
        </nav>
      </div>
    </header>
  );
}
