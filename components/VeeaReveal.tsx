"use client";

import { useEffect, useRef } from "react";

type Side = "rest" | "open";

// Tuning knobs (ms). Each phase finishes before the next one starts.
const COVER_MS = 280; // bar sweeps over the current text
const RESIZE_MS = 420; // solid bar grows / shrinks to the next text's width
const REVEAL_MS = 520; // bar clears, uncovering the next text

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Redaction transition: cover the text, resize the solid bar, uncover the other
 * text. Text is only ever swapped while the bar hides it.
 * Trigger: hovering the closest `.hero` (tap on touch screens).
 */
export default function VeeaReveal({ rest = "VEEA", open = "your expertise" }: { rest?: string; open?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const phrase = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current, w = word.current, p = phrase.current, b = bar.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !w || !p || !b || !hero) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let shown: Side | null = "rest"; // null = fully redacted, no text showing
    let target: Side = "rest";
    let left = 0, right = 0; // edges of the bar, in px
    let raf = 0;

    const show = (s: Side | null) => { shown = s; el.dataset.shown = s ?? "none"; };
    // the bar element overhangs the text slightly on both sides
    const width = (s: Side) => (s === "rest" ? w : p).offsetWidth + (b.offsetWidth - el.offsetWidth);
    const paint = () => {
      b.style.visibility = right - left > 0.5 ? "visible" : "hidden";
      b.style.clipPath = `inset(0 ${b.offsetWidth - right}px 0 ${left}px round .05em)`;
    };
    const tween = (l: number, r: number, ms: number, done: () => void) => {
      const l0 = left, r0 = right, t0 = performance.now();
      const frame = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - t0) / ms));
        left = l0 + (l - l0) * ease(k);
        right = r0 + (r - r0) * ease(k);
        paint();
        if (k < 1) raf = requestAnimationFrame(frame);
        else done();
      };
      raf = requestAnimationFrame(frame);
    };

    // Picks the next phase from the current state, so reversing mid-way
    // continues from where the bar is instead of jumping.
    const run = () => {
      cancelAnimationFrame(raf);
      if (shown === null) {
        tween(0, width(target), RESIZE_MS, () => { show(target); run(); });
        return;
      }
      const full = width(shown);
      const idle = right - left <= 0.5;
      if (shown === target) {
        if (idle) return;
        // phrase clears left to right; "VEEA" clears right to left (A first), as
        // does a cover that was interrupted before it finished
        const to = shown === "open" && right >= full - 0.5 ? full : 0;
        tween(to, to, REVEAL_MS, () => { left = right = 0; paint(); });
      } else {
        if (idle) left = right = 0;
        tween(0, full, COVER_MS, () => { show(null); run(); });
      }
    };

    const go = (next: Side) => {
      if (next === target) return;
      target = next;
      if (reduced.matches) {
        cancelAnimationFrame(raf);
        left = right = 0;
        paint();
        show(next);
      } else run();
    };

    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") go("open"); };
    const leave = (e: PointerEvent) => { if (e.pointerType !== "touch") go("rest"); };
    const tap = (e: MouseEvent) => {
      if ((e as PointerEvent).pointerType === "touch") go(target === "open" ? "rest" : "open");
    };
    hero.addEventListener("pointerenter", enter);
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("click", tap);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointerenter", enter);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("click", tap);
      left = right = 0;
      paint();
      show("rest");
    };
  }, [rest, open]);

  return (
    <span className="veea-reveal" ref={root} data-shown="rest">
      <span className="vr-word" ref={word}>{rest}</span>
      <span className="vr-phrase" ref={phrase} aria-hidden="true">{open}</span>
      <span className="vr-bar" ref={bar} aria-hidden="true" />
    </span>
  );
}
