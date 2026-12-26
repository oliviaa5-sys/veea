"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "talent", label: "How it works" },
  { id: "faq", label: "FAQ" },
  { id: "services", label: "Our solutions" },
  { id: "approach", label: "The Mauliv approach" },
  { id: "pilot", label: "Start with a pilot" },
];
const IDLE_HIDE_MS = 5000;

export default function SectionIndicator() {
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track which section is under the header.
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const vis = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) vis.add(e.target.id);
          else vis.delete(e.target.id);
        }
        const active = SECTIONS.find((s) => vis.has(s.id));
        setLabel(active ? active.label : null);
      },
      { rootMargin: "-56px 0px -55% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Show while scrolling; fade out after 2s of no scrolling; reappear on next scroll.
  useEffect(() => {
    const onScroll = () => {
      setVisible(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setVisible(false), IDLE_HIDE_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const show = visible && !!label;
  return (
    <div className={"section-bar" + (show ? " show" : "")} aria-hidden={!show} aria-live="polite">
      {label && (
        <span className="section-bar-label" key={label}>
          {label}
        </span>
      )}
    </div>
  );
}
