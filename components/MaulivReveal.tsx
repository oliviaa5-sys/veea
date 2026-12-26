"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (ms)
const COVER_OPEN = 620; // bar sweeps over "Mauliv" and grows to the phrase in one move
const REVEAL_OPEN = 560; // bar clears left to right, uncovering the phrase
const HOLD = 700; // least time the phrase stays readable, even after a brief hover
const LINGER = 1000; // how long the phrase stays once the pointer has left the hero
const COVER_CLOSE = 520; // bar sweeps back over the phrase
const REVEAL_CLOSE = 640; // bar shrinks right to left, uncovering "Mauliv"
const EASE = "cubic-bezier(.65,0,.35,1)";

// How the bar is cropped when `amount` of it (0…1) is showing, anchored to one side
const crop = (amount: number, side: "left" | "right") =>
  side === "left" ? `inset(0 ${(1 - amount) * 100}% 0 0)` : `inset(0 0 0 ${(1 - amount) * 100}%)`;

/**
 * Redaction transition between two texts. Every hover plays the whole sequence:
 * open, hold, close. Leaving early never cuts it short; staying keeps it open, and
 * coming back within LINGER of leaving does too.
 * The bar is uncovered rather than stretched, so its glitter stays sharp.
 * Its colour and glitter are settings in components/home/home.css.
 * Trigger: hovering the closest `.hero` (tap on touch screens).
 */
export default function MaulivReveal({ rest = "Mauliv", open = "your expertise" }: { rest?: string; open?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current, b = bar.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !b || !hero) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let alive = true, busy = false, hovering = false;
    let leftAt = -LINGER; // when the pointer last left
    let left: (() => void) | null = null; // resolves the "wait until the pointer leaves" step

    const show = (side: "rest" | "open" | "none") => { el.dataset.shown = side; };
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const sweep = async (from: number, to: number, origin: "left" | "right", ms: number) => {
      if (reduced.matches) return;
      b.style.clipPath = crop(to, origin); // where it rests once the animation ends
      await b.animate([{ clipPath: crop(from, origin) }, { clipPath: crop(to, origin) }], { duration: ms, easing: EASE })
        .finished.catch(() => {});
    };

    const play = async () => {
      if (busy) return;
      busy = true;
      do {
        await sweep(0, 1, "left", COVER_OPEN);
        if (!alive) return;
        show("open"); // swapped while the bar hides both texts
        await sweep(1, 0, "right", REVEAL_OPEN);
        await wait(HOLD);
        while (alive && (hovering || performance.now() - leftAt < LINGER)) {
          if (hovering) await new Promise<void>((r) => { left = r; });
          else await wait(LINGER - (performance.now() - leftAt));
        }
        if (!alive) return;
        await sweep(0, 1, "left", COVER_CLOSE);
        if (!alive) return;
        show("rest");
        await sweep(1, 0, "left", REVEAL_CLOSE);
      } while (alive && hovering); // pointer came back while it was closing
      busy = false;
    };

    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") { hovering = true; play(); } };
    const leave = (e: PointerEvent) => { if (e.pointerType !== "touch") { hovering = false; leftAt = performance.now(); left?.(); left = null; } };
    const tap = (e: MouseEvent) => { if ((e as PointerEvent).pointerType === "touch") play(); };
    hero.addEventListener("pointerenter", enter);
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("click", tap);
    return () => {
      alive = false;
      left?.();
      hero.removeEventListener("pointerenter", enter);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("click", tap);
      b.getAnimations().forEach((a) => a.cancel());
      b.style.clipPath = crop(0, "left");
      show("rest");
    };
  }, [rest, open]);

  return (
    <span className="Mauliv-reveal" ref={root} data-shown="rest">
      <span className="vr-word">{rest}</span>
      <span className="vr-phrase" aria-hidden="true">{open}</span>
      <span className="vr-bar" ref={bar} aria-hidden="true" />
    </span>
  );
}
