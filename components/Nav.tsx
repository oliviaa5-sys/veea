"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { HEALTH_URL } from "@/lib/site";
import { LogoMark } from "./Logo";

export default function Nav({showBusiness=true}:{showBusiness?:boolean}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const here = (href: string) => (path === href ? "page" as const : undefined);
  const header = useRef<HTMLElement>(null);
  const company = useRef<HTMLDetailsElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Hover only drives the menu on the desktop layout with a mouse; touch and keyboard keep tap/Enter.
  const canHover = () => matchMedia("(min-width: 941px) and (hover: hover)").matches;
  const hoverOpen = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || !canHover()) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (company.current) company.current.open = true;
  };
  // short delay so a cursor that slips off the edge for a moment doesn't snap it shut
  const hoverClose = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || !canHover()) return;
    hoverTimer.current = setTimeout(closeCompany, 140);
  };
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
        <a className="logo" href="/" aria-label="Mauliv home">
          <LogoMark />
          Mauliv<span style={{ color: "#6650e1" }}>.</span>
        </a>
        <button
          className="menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="navlinks"
          onClick={() => open ? close() : setOpen(true)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <nav id="navlinks" className={open ? "navlinks open" : "navlinks"} aria-label="Main navigation">
          <a href="/opportunities" aria-current={here("/opportunities")} onClick={close}>Opportunities</a>
          <a href="/#talent" onClick={close}>How it works</a>
          <details ref={company} className="company-nav" onPointerEnter={hoverOpen} onPointerLeave={hoverClose} onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) closeCompany();
          }}>
            {/* a mouse click would toggle it shut while hovering; keyboard clicks (detail 0) still toggle */}
            <summary onClick={e => { if (e.detail > 0 && canHover()) e.preventDefault(); }} data-current={["/company", "/security", "/blogs"].includes(path) || undefined}>Company</summary>
            <div>
              {[["About us","/company"],["Security","/security"],["Blogs","/blogs"]].map(([label,href]) => (
                <a key={label} href={href} aria-current={here(href)} onClick={close}>{label}</a>
              ))}
            </div>
          </details>
          <a href="/faq" aria-current={here("/faq")} onClick={close}>Contributor FAQ</a>
          {showBusiness&&<a href={HEALTH_URL} onClick={close}>For businesses</a>}
        </nav>
        <a className="btn btn-dark sign" href="/contributor">Contributor sign in</a>
      </div>
    </header>
  );
}
