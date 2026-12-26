"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const TILT = 7; // how far the card leans towards the mouse, in degrees
const SHIFT = [-10, 6, 14]; // how far the back, middle and front layers slide, in px
const GLIDE = 7; // how quickly it follows the mouse: lower is slower and softer

const C = 260; // centre of the 520×520 drawing

// Outer "human signal" nodes, each named after one of Mauliv's services.
const NODES = [
  { x: 72, y: 260, r: 5, label: "Speech evaluation" },
  { x: 141, y: 171, r: 7, label: "Preference ranking" },
  { x: 260, y: 72, r: 5, label: "Expert reasoning" },
  { x: 361, y: 115, r: 6, label: "Multimodal annotation" },
  { x: 448, y: 260, r: 5, label: "Fact verification" },
  { x: 380, y: 350, r: 6, label: "Rubric evaluation" },
  { x: 260, y: 447, r: 5, label: "Quality review" },
  { x: 120, y: 377, r: 5, label: "Human feedback" },
];

const SPARKS = [
  { x: 185, y: 120, r: 3 },
  { x: 406, y: 183, r: 4 },
  { x: 334, y: 415, r: 3 },
  { x: 100, y: 310, r: 4 },
];

// One separately moving part: a square of the drawing, `size` wide and centred on x, y.
// Each is its own element, so the browser can move it without redrawing the rest.
function Part({ x = C, y = C, size, className, style, children }: { x?: number; y?: number; size: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  const left = x - size / 2;
  const top = y - size / 2;
  const box = { left: `${left / 5.2}%`, top: `${top / 5.2}%`, width: `${size / 5.2}%` };
  return (
    <svg className={className} viewBox={`${left} ${top} ${size} ${size}`} style={{ ...box, ...style }} aria-hidden="true">
      {children}
    </svg>
  );
}

export default function HeroVisual() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [bursts, setBursts] = useState<number[]>([]);

  // The card glides after the mouse instead of jumping to it, and stops working once it settles.
  useEffect(() => {
    const area = wrap.current!;
    const card = area.querySelector<HTMLElement>(".hv")!;
    const layers = card.querySelectorAll<HTMLElement>(".hv-layer");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const x = { at: 0, speed: 0, to: 0 };
    const y = { at: 0, speed: 0, to: 0 };
    let frame = 0;
    let last = 0;

    // A spring with no bounce; gives the same curve at any screen refresh rate.
    const follow = (a: typeof x, dt: number) => {
      const gap = a.at - a.to;
      const pull = (a.speed + GLIDE * gap) * dt;
      const fade = Math.exp(-GLIDE * dt);
      a.at = a.to + (gap + pull) * fade;
      a.speed = (a.speed - GLIDE * pull) * fade;
      return Math.abs(a.at - a.to) + Math.abs(a.speed) > 0.001;
    };
    const draw = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      const movingX = follow(x, dt);
      const movingY = follow(y, dt);
      card.style.transform = `perspective(1000px) rotateY(${x.at * TILT}deg) rotateX(${y.at * -TILT}deg)`;
      layers.forEach((layer, i) => {
        layer.style.transform = `translate3d(${x.at * SHIFT[i]}px, ${y.at * SHIFT[i]}px, 0)`;
      });
      frame = movingX || movingY ? requestAnimationFrame(draw) : 0;
    };
    const aim = (toX: number, toY: number) => {
      x.to = toX;
      y.to = toY;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      const box = area.getBoundingClientRect();
      aim(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const onLeave = () => aim(0, 0);

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // The core breathes faster under the mouse. Changing the rate keeps its place in the breath.
  const breathe = (rate: number) =>
    wrap.current?.querySelector(".hv-breathe")?.getAnimations().forEach((a) => a.updatePlaybackRate(rate));

  // Clicking the core sends a pulse outward.
  const burst = () => {
    const id = Date.now();
    setBursts((b) => [...b.slice(-3), id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1400);
  };

  const heading = active === null ? "MAULIV / HUMAN SIGNAL" : `SIGNAL / ${NODES[active].label.toUpperCase()}`;

  return (
    <div className="hero-visual" ref={wrap}>
      <div className={active === null ? "hv" : "hv hv-focus"}>
        <svg className="hv-frame" viewBox="0 0 520 520" role="img" aria-labelledby="visual-title visual-desc">
          <title id="visual-title">Human feedback into model intelligence</title>
          <desc id="visual-desc">An animated network of connected human signals converging into an illuminated central model.</desc>
          <defs>
            <radialGradient id="core">
              <stop stopColor="#e4dfff" />
              <stop offset=".35" stopColor="#a28cf8" />
              <stop offset="1" stopColor="#362b70" />
            </radialGradient>
            <radialGradient id="halo">
              <stop stopColor="#8c73ef" stopOpacity=".32" />
              <stop offset="1" stopColor="#8c73ef" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="edge">
              <stop stopColor="#6553bb" />
              <stop offset="1" stopColor="#d9ceff" />
            </linearGradient>
            <pattern id="grid" width="29" height="29" patternUnits="userSpaceOnUse">
              <path d="M29 0H0V29" fill="none" stroke="#a49ae5" strokeOpacity=".09" />
            </pattern>
          </defs>
          <rect x="16" y="16" width="488" height="488" rx="28" fill="url(#grid)" stroke="#6a628b" strokeOpacity=".35" />
          <g fontSize="10" letterSpacing="1.5" fill="#c8baff">
            <g aria-live="polite">
              <text key={heading} className="hv-heading" x="36" y="44">{heading}</text>
            </g>
            <text x="484" y="480" textAnchor="end">01 — INTELLIGENCE</text>
          </g>
        </svg>
        <Part size={450} className="hv-halo">
          <circle cx={C} cy={C} r="225" fill="url(#halo)" />
        </Part>

        {/* Orbits: back layer, drifts against the mouse and turns slowly. pathLength makes the dashes meet evenly. */}
        <div className="hv-layer">
          <Part size={384} className="hv-spin">
            <g fill="none" stroke="#9b86f0" strokeOpacity=".37">
              <circle cx={C} cy={C} r="151" />
              <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(-30 260 260)" />
              <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(32 260 260)" />
              <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(90 260 260)" />
            </g>
          </Part>
          <Part size={380} className="hv-spin hv-ring">
            <circle cx={C} cy={C} r="188" pathLength="1179" fill="none" stroke="#9b86f0" strokeOpacity=".37" strokeDasharray="2 7" />
          </Part>
          <Part size={228} className="hv-spin hv-ring-in">
            <circle cx={C} cy={C} r="112" pathLength="702" fill="none" stroke="#9b86f0" strokeOpacity=".37" strokeDasharray="5 8" />
          </Part>
        </div>

        {/* Network: middle layer */}
        <div className="hv-layer">
          <Part size={384} className="hv-edges">
            <g fill="none" stroke="url(#edge)" strokeOpacity=".8" strokeWidth="1.3">
              <path d="M72 260L141 171 260 260 361 115 448 260 260 260 380 350 260 447 260 260 120 377 72 260" />
              <path d="M260 72L260 260 141 171 120 377 380 350 361 115 260 72M448 260L380 350M260 447L120 377" />
            </g>
          </Part>

          {/* Spokes light up for the hovered node */}
          <Part size={384}>
            {NODES.map((n, i) => (
              <line key={i} className={active === i ? "hv-spoke on" : "hv-spoke"} x1={n.x} y1={n.y} x2={C} y2={C} />
            ))}
          </Part>

          {/* Signals travelling from each node into the core */}
          {NODES.map((n, i) => (
            <Part
              key={i}
              size={6}
              className="hv-signal"
              style={{
                "--x": `${(n.x - C) / 5.2}cqw`,
                "--y": `${(n.y - C) / 5.2}cqw`,
                animationDuration: `${2.8 + (i % 3) * 0.5}s`,
                animationDelay: `${i * 0.45}s`,
              } as CSSProperties}
            >
              <circle cx={C} cy={C} r="2.6" fill="#e9e3ff" />
            </Part>
          ))}

          {SPARKS.map((s, i) => (
            <Part key={i} x={s.x} y={s.y} size={10} className="hv-spark" style={{ animationDelay: `${i * 0.9}s` }}>
              <circle cx={s.x} cy={s.y} r={s.r} fill="#d9f99d" />
            </Part>
          ))}

          {NODES.map((n, i) => (
            <div
              key={i}
              className={active === i ? "hv-node on" : "hv-node"}
              style={{ left: `${n.x / 5.2}%`, top: `${n.y / 5.2}%` }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              role="img"
              aria-label={n.label}
            >
              <svg viewBox="-16 -16 32 32" style={{ animationDelay: `${i * 0.35}s` }} aria-hidden="true">
                <circle className="hv-node-ring" r={n.r + 7} fill="none" stroke="#d9f99d" strokeWidth="1.2" />
                <circle className="hv-node-dot" r={n.r} />
              </svg>
            </div>
          ))}
        </div>

        {/* Core: front layer, moves the most */}
        <div className="hv-layer">
          {bursts.map((id) => (
            <Part key={id} size={170} className="hv-burst">
              <circle cx={C} cy={C} r="83" fill="none" stroke="#d9f99d" strokeWidth="2" />
            </Part>
          ))}
          <Part size={168}>
            <circle
              className="hv-core"
              cx={C}
              cy={C}
              r="83"
              fill="#13152e"
              stroke="#a291ef"
              strokeOpacity=".8"
              onClick={burst}
              onPointerEnter={() => breathe(2.8)}
              onPointerLeave={() => breathe(1)}
            />
          </Part>
          <Part size={136} className="hv-breathe">
            <circle cx={C} cy={C} r="67" fill="url(#core)" />
          </Part>
          <Part size={122} className="hv-spin hv-hex">
            <g fill="none" stroke="#f1ebff" strokeOpacity=".8">
              <path d="M260 201L312 230V289L260 319 208 289V230Z M260 201V319M208 230L312 289M312 230L208 289 M208 230L260 260 312 230M208 289L260 260 312 289" />
              <circle cx={C} cy={C} r="19" />
            </g>
          </Part>
          <Part size={12} className="hv-heart">
            <circle cx={C} cy={C} r="5" fill="#fff" />
          </Part>
        </div>

        {[[43.5, 62], [476.5, 445]].map(([x, y]) => (
          <Part key={x} x={x} y={y} size={16} className="hv-spark hv-cross">
            <path d={`M${x - 7.5} ${y}h15M${x} ${y - 7.5}v15`} stroke="#d9f99d" strokeWidth="1.4" />
          </Part>
        ))}
      </div>
      <div className="hero-caption">
        <span>Human insight</span>
        <span>Structured feedback</span>
        <span>Model intelligence</span>
      </div>
    </div>
  );
}
