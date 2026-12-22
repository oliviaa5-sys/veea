"use client";

import { useRef, useState, type PointerEvent } from "react";

const C = 260; // centre of the 520×520 drawing

// Outer "human signal" nodes, each named after one of VEEA's services.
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

export default function HeroVisual() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [bursts, setBursts] = useState<number[]>([]);

  // Mouse position → CSS variables (-1…1) that tilt the card and shift its layers.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !wrap.current) return;
    const box = wrap.current.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * 2 - 1;
    const py = ((e.clientY - box.top) / box.height) * 2 - 1;
    wrap.current.style.setProperty("--px", px.toFixed(3));
    wrap.current.style.setProperty("--py", py.toFixed(3));
  };
  const onLeave = () => {
    wrap.current?.style.setProperty("--px", "0");
    wrap.current?.style.setProperty("--py", "0");
    setActive(null);
  };

  // Clicking the core sends a pulse outward.
  const burst = () => {
    const id = Date.now();
    setBursts((b) => [...b.slice(-3), id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1400);
  };

  const heading = active === null ? "VEEA / HUMAN SIGNAL" : `SIGNAL / ${NODES[active].label.toUpperCase()}`;

  return (
    <div className="hero-visual" ref={wrap} onPointerMove={onMove} onPointerLeave={onLeave}>
      <svg
        className={active === null ? "hv" : "hv hv-focus"}
        viewBox="0 0 520 520"
        role="img"
        aria-labelledby="visual-title visual-desc"
      >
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
        <circle className="hv-halo" cx={C} cy={C} r="225" fill="url(#halo)" />

        {/* Orbits: back layer, drifts against the mouse and turns slowly */}
        <g className="hv-layer hv-back">
          <g className="hv-spin" fill="none" stroke="#9b86f0" strokeOpacity=".37">
            <circle className="hv-flow" cx={C} cy={C} r="188" strokeDasharray="2 7" />
            <circle cx={C} cy={C} r="151" />
            <circle className="hv-flow hv-flow-rev" cx={C} cy={C} r="112" strokeDasharray="5 8" />
            <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(-30 260 260)" />
            <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(32 260 260)" />
            <ellipse cx={C} cy={C} rx="190" ry="85" transform="rotate(90 260 260)" />
          </g>
        </g>

        {/* Network: middle layer */}
        <g className="hv-layer hv-mid">
          <g className="hv-edges" fill="none" stroke="url(#edge)" strokeOpacity=".8" strokeWidth="1.3">
            <path d="M72 260L141 171 260 260 361 115 448 260 260 260 380 350 260 447 260 260 120 377 72 260" />
            <path d="M260 72L260 260 141 171 120 377 380 350 361 115 260 72M448 260L380 350M260 447L120 377" />
          </g>

          {/* Spokes light up for the hovered node */}
          <g fill="none" strokeWidth="2" strokeLinecap="round">
            {NODES.map((n, i) => (
              <line key={i} className={active === i ? "hv-spoke on" : "hv-spoke"} x1={n.x} y1={n.y} x2={C} y2={C} />
            ))}
          </g>

          {/* Signals travelling from each node into the core */}
          <g className="hv-signals" fill="#e9e3ff">
            {NODES.map((n, i) => (
              <circle key={i} r="2.6">
                <animateMotion
                  path={`M${n.x} ${n.y}L${C} ${C}`}
                  dur={`${2.4 + (i % 3) * 0.5}s`}
                  begin={`${i * 0.45}s`}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  keyTimes="0;.15;.75;1"
                  dur={`${2.4 + (i % 3) * 0.5}s`}
                  begin={`${i * 0.45}s`}
                  repeatCount="indefinite"
                />
              </circle>
            ))}
          </g>

          <g fill="#d9f99d">
            {SPARKS.map((s, i) => (
              <circle key={i} className="hv-spark" style={{ animationDelay: `${i * 0.9}s` }} cx={s.x} cy={s.y} r={s.r} />
            ))}
          </g>

          {NODES.map((n, i) => (
            <g
              key={i}
              className={active === i ? "hv-node on" : "hv-node"}
              style={{ transformOrigin: `${n.x}px ${n.y}px`, animationDelay: `${i * 0.35}s` }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              aria-label={n.label}
            >
              <circle cx={n.x} cy={n.y} r="16" fill="transparent" />
              <circle className="hv-node-ring" cx={n.x} cy={n.y} r={n.r + 7} fill="none" stroke="#d9f99d" strokeWidth="1.2" />
              <circle className="hv-node-dot" cx={n.x} cy={n.y} r={n.r} fill="#c2b1ff" />
            </g>
          ))}
        </g>

        {/* Core: front layer, follows the mouse */}
        <g className="hv-layer hv-front">
          {bursts.map((id) => (
            <circle key={id} className="hv-burst" cx={C} cy={C} r="83" fill="none" stroke="#d9f99d" strokeWidth="2" />
          ))}
          <g className="hv-core" onClick={burst}>
            <circle cx={C} cy={C} r="83" fill="#13152e" stroke="#a291ef" strokeOpacity=".8" />
            <circle className="hv-breathe" cx={C} cy={C} r="67" fill="url(#core)" />
            <g className="hv-hex" fill="none" stroke="#f1ebff" strokeOpacity=".8" strokeWidth="1">
              <path d="M260 201L312 230V289L260 319 208 289V230Z M260 201V319M208 230L312 289M312 230L208 289 M208 230L260 260 312 230M208 289L260 260 312 289" />
              <circle cx={C} cy={C} r="19" />
            </g>
            <circle className="hv-heart" cx={C} cy={C} r="5" fill="#fff" />
          </g>
        </g>

        <g fontFamily="system-ui,sans-serif" fontSize="10" letterSpacing="1.5" fill="#c8baff">
          <text x="36" y="44" aria-live="polite">{heading}</text>
          <text x="484" y="480" textAnchor="end">01 — INTELLIGENCE</text>
        </g>
        <g className="hv-cross" stroke="#d9f99d" strokeWidth="1.4">
          <path d="M36 62h15M43.5 54.5v15M469 445h15M476.5 437.5v15" />
        </g>
      </svg>
      <div className="hero-caption">
        <span>Human insight</span>
        <span>Structured feedback</span>
        <span>Model intelligence</span>
      </div>
    </div>
  );
}
