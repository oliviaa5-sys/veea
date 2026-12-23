"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "./Logo";

export default function Nav({showBusiness=true}:{showBusiness?:boolean}) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const company = useRef<HTMLDetailsElement>(null);
  const closeCompany = () => {
    if (company.current) company.current.open = false;
  };
  const close = () => {
    closeCompany();
    setOpen(false);
  };
  useEffect(()=>{if(location.hash.startsWith("#workspace/contributor"))location.replace("/contributor")},[]);


  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (company.current?.open) {
        closeCompany();
        company.current.querySelector("summary")?.focus();
      } else if (open) {
        setOpen(false);
        header.current?.querySelector<HTMLButtonElement>(".menu")?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!company.current?.contains(e.target as Node)) closeCompany();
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
          onClick={() => open ? close() : setOpen(true)}
        >
          {open ? "×" : "☰"}
        </button>
        <nav id="navlinks" className={open ? "navlinks open" : "navlinks"} aria-label="Main navigation">
          <a href="/opportunities" onClick={close}>Opportunities</a>
          <a href="/#talent" onClick={close}>How it works</a>
          <details ref={company} className="company-nav" onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) closeCompany();
          }}>
            <summary>Company</summary>
            <div>
              {[["About us","/company"],["Security","/security"],["Blogs","/blogs"]].map(([label,href]) => (
                <a key={label} href={href} onClick={close}>{label}</a>
              ))}
            </div>
          </details>
          <a href="/faq" onClick={close}>Contributor FAQ</a>
          {showBusiness&&<a href="/#services" onClick={close}>For businesses</a>}
        </nav>
        <a className="btn btn-dark sign" href="/contributor">Contributor sign in</a>
      </div>
    </header>
  );
}
