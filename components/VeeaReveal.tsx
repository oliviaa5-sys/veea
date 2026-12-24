"use client";

import { useEffect, useRef } from "react";
import { GeistPixelSquare } from "geist/font/pixel/square";

// Timing (ms)
const FILL = 340; // the letters turn into pixels and fill up until each one is a solid block
const SPREAD = 300; // the blocks slide apart, or together, into one block per letter of the next word
const CLEAR = 460; // the blocks empty out row by row, leaving the next word
const HOLD = 700; // least time the phrase stays readable, even after a brief hover

// Look
const CELLS = 5; // small squares across the height of an "x"
const GAP = 0.16; // space between them, as a share of one square
const APART = 0.13; // space between two blocks, as a share of their height
const SPECKS = 1 / 140; // glitter on the blocks: specks per square pixel
const TOGETHER = 0.55; // 1: every letter changes at once. Lower: they take turns, in random order

type Box = { x: number; y: number; w: number; h: number };
// `block` is the solid shape a letter becomes; `top` and `bottom` are how far its ink really reaches
type Letter = { char: string; x: number; y: number; block: Box; top: number; bottom: number; turn: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where each letter of a word sits, and the block it turns into: as tall as an "x", or a capital. */
function measure(ctx: CanvasRenderingContext2D, word: HTMLElement, font: string, origin: DOMRect): Letter[] {
  const text = word.firstChild as Text;
  const range = document.createRange();
  const letters: Letter[] = [];
  ctx.font = font;
  for (let i = 0; i < text.length; i++) {
    const char = text.data[i];
    if (char === " ") continue;
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const at = range.getBoundingClientRect(), ink = ctx.measureText(char);
    const x = at.left - origin.left, y = at.top - origin.top + ink.fontBoundingBoxAscent;
    const height = ctx.measureText(char === char.toUpperCase() ? "E" : "x").actualBoundingBoxAscent;
    const block = { x: x - ink.actualBoundingBoxLeft, y: y - height, w: ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight, h: height };
    const before = i > 0 && text.data[i - 1] !== " " ? letters[letters.length - 1].block : null;
    if (before) { // the same space between every two blocks, even where the letters touch
      const middle = (before.x + before.w + block.x) / 2, space = height * APART, end = block.x + block.w;
      before.w = middle - space / 2 - before.x;
      block.x = middle + space / 2;
      block.w = end - block.x;
    }
    letters.push({ char, x, y, block, top: y - ink.actualBoundingBoxAscent, bottom: y + ink.actualBoundingBoxDescent, turn: 0 });
  }
  const order = letters.map((_, i) => i).sort(() => Math.random() - 0.5);
  order.forEach((letter, place) => { letters[letter].turn = place / Math.max(1, order.length - 1); });
  return letters;
}

/**
 * Changes one text into another through blocks: letters fill up into solid blocks, the blocks
 * move to where the next word's letters go, then empty out to show them.
 * Every hover plays the whole sequence: open, hold, close. Leaving early never cuts it short;
 * staying keeps it open. The blocks are drawn on a canvas over the word, which stays real text.
 * They are cut out of one strip of midnight glitter that stays put while they move across it.
 * Trigger: hovering the closest `.hero` (tap on touch screens).
 * Colour and glitter: `--blocks` and `--blocks-glitter` in home.css.
 */
export default function VeeaReveal({ rest = "VEEA", open = "your expertise" }: { rest?: string; open?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, c = canvas.current;
    const ctx = c?.getContext("2d");
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !c || !ctx || !hero) return;

    const [word, phrase] = el.querySelectorAll<HTMLElement>("span");
    const pixels = GeistPixelSquare.style.fontFamily;
    document.fonts.load(`500 40px ${pixels}`).catch(() => {});

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let alive = true, busy = false, hovering = false, frame = 0;
    let left: (() => void) | null = null; // resolves the "wait until the pointer leaves" step

    const show = (side: "rest" | "open" | "none") => { el.dataset.shown = side; };
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    const change = (fromWord: HTMLElement, toWord: HTMLElement, side: "rest" | "open") => new Promise<void>((done) => {
      if (reduced.matches) { show(side); return done(); }

      const area = c.getBoundingClientRect(), scale = Math.min(window.devicePixelRatio || 1, 3);
      c.width = Math.round(area.width * scale);
      c.height = Math.round(area.height * scale);
      ctx.scale(scale, scale);

      const style = getComputedStyle(el), size = parseFloat(style.fontSize);
      const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      const pixelFont = `500 ${size}px ${pixels}`;
      const ink = style.color, color = getComputedStyle(c).color;
      const glitter = Number(style.getPropertyValue("--blocks-glitter")) || 0;
      const from = measure(ctx, fromWord, font, area), to = measure(ctx, toWord, font, area);
      const cell = ctx.measureText("x").actualBoundingBoxAscent / CELLS;

      // The strip the blocks are cut from: darker toward both ends, with specks that catch the light in turn
      const shade = ctx.createLinearGradient(0, 0, area.width, 0);
      shade.addColorStop(0, "rgb(0 0 0/.38)");
      shade.addColorStop(0.38, "rgb(0 0 0/0)");
      shade.addColorStop(0.66, "rgb(0 0 0/0)");
      shade.addColorStop(1, "rgb(0 0 0/.3)");
      const specks = Array.from({ length: glitter ? Math.round(area.width * area.height * SPECKS) : 0 }, () => ({
        x: Math.random() * area.width,
        y: Math.random() * area.height,
        size: 0.8 + Math.random() * 0.3,
        light: 0.45 + Math.random() * 0.55,
        phase: Math.random() * 2 * Math.PI,
      }));

      let shape = new Path2D(); // every block, or small square, on screen right now
      const solid = (b: Box) => shape.rect(b.x, b.y, b.w, b.h);
      const paint = (t: number) => {
        for (const fill of [color, shade]) { ctx.fillStyle = fill; ctx.fill(shape); }
        ctx.save();
        ctx.clip(shape);
        ctx.fillStyle = "#d5d9ff";
        for (const s of specks) {
          ctx.globalAlpha = glitter * s.light * (0.65 + 0.35 * Math.sin(t / 290 + s.phase));
          ctx.fillRect(s.x, s.y, s.size, s.size);
        }
        ctx.restore();
      };

      const letter = (l: Letter) => {
        ctx.fillStyle = ink;
        ctx.font = font;
        ctx.fillText(l.char, l.x, l.y);
      };

      // The pixel letter, stretched to its block. `above` and `below` (0 to 1) show the parts that stick out of the block.
      const pixel = ({ char, block, top, bottom }: Letter, above: number, below: number) => {
        ctx.fillStyle = ink;
        ctx.font = pixelFont;
        const m = ctx.measureText(char), end = block.y + block.h;
        const from = mix(block.y, Math.min(top, block.y), above), to = mix(end, Math.max(bottom, end), below);
        ctx.save();
        ctx.beginPath();
        ctx.rect(block.x, from, block.w, to - from);
        ctx.clip();
        ctx.translate(block.x, top);
        ctx.scale(block.w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), (bottom - top) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
        ctx.fillText(char, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
        ctx.restore();
      };

      // The small squares of a block, row by row. `sizeOf` says how big each one is right now, 0 to 1.
      const squares = ({ block }: Letter, sizeOf: (index: number, count: number) => number) => {
        const cols = Math.max(2, Math.round(block.w / cell)), rows = Math.max(2, Math.round(block.h / cell));
        const w = block.w / cols, h = block.h / rows;
        for (let i = 0; i < cols * rows; i++) {
          const s = sizeOf(i, cols * rows) * (1 - GAP);
          if (s > 0) shape.rect(block.x + w * ((i % cols) + (1 - s) / 2), block.y + h * (Math.floor(i / cols) + (1 - s) / 2), w * s, h * s);
        }
      };

      const own = (l: Letter, t: number) => clamp((t - l.turn * (1 - TOGETHER)) / TOGETHER); // a letter's own progress

      const draw = (t: number) => {
        ctx.clearRect(0, 0, area.width, area.height);
        shape = new Path2D();
        if (t < FILL) {
          for (const l of from) {
            const p = own(l, t / FILL);
            if (p <= 0) letter(l);
            else if (p >= 1) solid(l.block);
            else {
              pixel(l, 1 - clamp((p - 0.2) * 5), 1 - clamp((p - 0.7) * 5));
              squares(l, (i, n) => clamp(((p - 0.2) / 0.8) * (n + 2) - i));
            }
          }
        } else if (t < FILL + SPREAD) {
          const n = Math.max(from.length, to.length);
          for (let i = 0; i < n; i++) {
            const a = from[Math.floor((i * from.length) / n)].block, b = to[Math.floor((i * to.length) / n)].block;
            const p = 1 - (1 - (t - FILL) / SPREAD) ** 4;
            solid({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });
          }
        } else {
          for (const l of to) {
            const p = own(l, (t - FILL - SPREAD) / CLEAR);
            if (p <= 0) solid(l.block);
            else if (p >= 1) letter(l);
            else {
              pixel(l, clamp(p * 5), clamp((p - 0.5) * 5));
              squares(l, (i, n) => 1 - clamp((p / 0.8) * (n + 2) - i));
            }
          }
        }
        paint(t);
      };

      const start = performance.now();
      const step = (now: number) => {
        const t = Math.max(0, now - start);
        if (!alive) return done();
        if (t >= FILL + SPREAD + CLEAR) {
          ctx.clearRect(0, 0, area.width, area.height);
          show(side);
          return done();
        }
        draw(t);
        frame = requestAnimationFrame(step);
      };
      draw(0);
      show("none");
      frame = requestAnimationFrame(step);
    });

    const play = async () => {
      if (busy) return;
      busy = true;
      do {
        await change(word, phrase, "open");
        await wait(HOLD);
        if (alive && hovering) await new Promise<void>((r) => { left = r; });
        if (!alive) return;
        await change(phrase, word, "rest");
      } while (alive && hovering); // pointer came back while it was closing
      busy = false;
    };

    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") { hovering = true; play(); } };
    const leave = (e: PointerEvent) => { if (e.pointerType !== "touch") { hovering = false; left?.(); left = null; } };
    const tap = (e: MouseEvent) => { if ((e as PointerEvent).pointerType === "touch") play(); };
    hero.addEventListener("pointerenter", enter);
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("click", tap);
    return () => {
      alive = false;
      left?.();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointerenter", enter);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("click", tap);
      show("rest");
    };
  }, [rest, open]);

  return (
    <span className="veea-reveal" ref={root} data-shown="rest">
      <span className="vr-word">{rest}</span>
      <span className="vr-phrase" aria-hidden="true">{open}</span>
      <canvas ref={canvas} aria-hidden="true" />
    </span>
  );
}
