"use client";

import { useEffect, useRef } from "react";
import { HOME, LAND, POINTS } from "./globe-map";

// ==== Settings ====
const GLOBE = {
  size: 0.42, // radius, as a share of the hero's height
  x: 0.755, y: 0.535, // where its centre sits in the hero, 0 to 1
  lon: -93, lat: 40, // the place that faces the visitor
  sway: 13, // how many degrees it turns to each side
};
const MOUSE = 1; // how much everything leans toward the pointer: 0 is not at all
const SPEED = 1; // 0.5 is half as fast
const VIOLET = [0.725, 0.663, 1], LIME = [0.851, 0.976, 0.616], PALE = [0.9, 0.9, 1];

// What the model asks, and what a person answers. One per service on the page.
const TASKS = [
  ["Which answer is better?", "Response B"],
  ["Is this claim true?", "Verified"],
  ["What is in this image?", "Cyclist"],
  ["Does step 3 follow?", "No, fix it"],
  ["Does this voice sound natural?", "4 out of 5"],
  ["Do both reviewers agree?", "Yes"],
];
// Seconds: the question flies out, a person looks at it, decides, and the answer flies back and spreads
const ASK = 1.5, LOOK = 1.5, DECIDED = 1.7, BACK = 1.3, SPREAD = 1.9, REST = 0.6;
const ROUND = ASK + LOOK + DECIDED + BACK + SPREAD + REST;

// One shape draws everything: a line with round ends. With both ends in one place it is a dot.
const VERTEX = `#version 300 es
in vec2 corner; in vec4 ends; in vec2 form; in vec3 color; in vec2 fade;
uniform vec2 size; out vec2 at; flat out vec4 e; flat out vec2 f; flat out vec3 c; flat out vec2 k;
void main(){
  vec2 a = ends.xy, b = ends.zw, d = b - a; float l = length(d); d = l > .001 ? d / l : vec2(1., 0.);
  float r = form.x + 1.; vec2 n = vec2(-d.y, d.x);
  at = mix(a - d * r, b + d * r, corner.x * .5 + .5) + n * corner.y * r;
  e = ends; f = form; c = color; k = fade;
  gl_Position = vec4(at / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
const FRAGMENT = `#version 300 es
precision highp float; uniform float ratio;
in vec2 at; flat in vec4 e; flat in vec2 f; flat in vec3 c; flat in vec2 k; out vec4 o;
void main(){
  vec2 d = e.zw - e.xy; float l = dot(d, d), h = l > 0. ? clamp(dot(at - e.xy, d) / l, 0., 1.) : 0.;
  float far = length(at - e.xy - d * h), edge = .5 / ratio;
  float a = f.y > 0. ? pow(max(0., 1. - far / f.x), 2.) : 1. - smoothstep(f.x - edge, f.x + edge, far);
  a *= mix(k.x, k.y, h);
  o = vec4(c * a, a * (1. - f.y));
}`;
const SIZE = 11; // numbers per shape

type P = { x: number; y: number; z: number; show?: number };
type Job = { task: number; from: number; person: number; start: number; lane: number };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const bit = (hex: string, i: number) => (parseInt(hex[i >> 2], 16) >> (3 - (i & 3))) & 1;

/** A globe of reviewers and the model they teach. Decorative, so it is hidden from screen readers. */
export default function HeroGlobe() {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = box.current!, canvas = ref.current!;
    const hero = canvas.closest<HTMLElement>(".hero");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!hero || !gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const attribute = (name: string, count: number, offset: number, stride: number, each: number) => {
      const i = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, count, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(i, each);
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    attribute("corner", 2, 0, 2, 0);
    const shapes = new Float32Array(9000 * SIZE);
    let count = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, shapes.byteLength, gl.DYNAMIC_DRAW);
    attribute("ends", 4, 0, SIZE, 1);
    attribute("form", 2, 4, SIZE, 1);
    attribute("color", 3, 6, SIZE, 1);
    attribute("fade", 2, 9, SIZE, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const line = (x0: number, y0: number, x1: number, y1: number, r: number, c: number[], a0: number, a1 = a0, glow = 0) => {
      if ((a0 < 0.004 && a1 < 0.004) || (count + 1) * SIZE > shapes.length) return;
      shapes.set([x0, y0, x1, y1, r, glow, c[0], c[1], c[2], a0, a1], count++ * SIZE);
    };
    const dot = (x: number, y: number, r: number, c: number[], a: number, glow = 0) => line(x, y, x, y, r, c, a, a, glow);

    // ---- the globe: a point for every patch of land, joined to its neighbours
    const land: number[][] = [], people: number[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINTS; i++) {
      if (!bit(LAND, i)) continue;
      const y = 1 - (2 * (i + 0.5)) / POINTS, r = Math.sqrt(1 - y * y), lon = i * golden;
      if (bit(HOME, i)) people.push(land.length);
      land.push([r * Math.sin(lon), y, r * Math.cos(lon)]);
    }
    const joined: number[][] = [];
    for (let a = 0; a < land.length; a++) for (let b = a + 1; b < land.length; b++) {
      const d = Math.hypot(land[a][0] - land[b][0], land[a][1] - land[b][1], land[a][2] - land[b][2]);
      if (d < 0.093) joined.push([a, b]);
    }
    const rings: number[][][] = [];
    for (let k = 0; k < 12; k++) rings.push(Array.from({ length: 37 }, (_, i) => { const a = ((i * 5 - 90) * Math.PI) / 180, l = (k * Math.PI) / 6; return [Math.cos(a) * Math.sin(l), Math.sin(a), Math.cos(a) * Math.cos(l)]; }));
    for (const deg of [-60, -30, 0, 30, 60]) rings.push(Array.from({ length: 73 }, (_, i) => { const a = (deg * Math.PI) / 180, l = (i * Math.PI) / 36; return [Math.cos(a) * Math.sin(l), Math.sin(a), Math.cos(a) * Math.cos(l)]; }));
    const streaks = Array.from({ length: 46 }, () => ({ angle: Math.random() * 2 * Math.PI, rate: 0.05 + Math.random() * 0.07, phase: Math.random(), depth: Math.random() }));

    // ---- the model: layers of nodes, each one joined to the nearest few in the next layer
    const COLS = 13, ROWS = 9;
    const weights = Array.from({ length: COLS * ROWS * 3 }, () => 0.25 + Math.random() * 0.75);
    const learned = new Float32Array(COLS * ROWS); // how lit up a node is by feedback

    let width = 0, height = 0, narrow = false, clock = 0, last = 0, request = 0, seen = false;
    const aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
    const jobs: Job[] = [0, 1, 2].map((lane) => ({ task: lane, from: 0, person: -1, start: -ROUND, lane }));
    let nextTask = 0;
    const tags = [...root.querySelectorAll<HTMLElement>(".globe-tag")];

    const spots: P[] = land.map(() => ({ x: 0, y: 0, z: 0 }));
    const nodes: P[] = Array.from({ length: COLS * ROWS }, () => ({ x: 0, y: 0, z: 0 }));

    const draw = () => {
      count = 0;
      const t = clock;
      const R = narrow ? Math.min(width * 0.36, 190) : Math.min(height * GLOBE.size, width * 0.24);
      const cx = narrow ? width * 0.5 : width * GLOBE.x, cy = narrow ? height - R * 0.64 : height * GLOBE.y;
      const yaw = ((-GLOBE.lon + Math.sin(t * 0.11) * GLOBE.sway + lean.x * 12) * Math.PI) / 180;
      const pitch = ((GLOBE.lat + Math.sin(t * 0.07) * 3 - lean.y * 7) * Math.PI) / 180;
      const sy = Math.sin(yaw), cyw = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
      const gx = cx + lean.x * 10, gy = cy + lean.y * 7;
      const place = (v: number[], out: P, grow = 1) => {
        const x = v[0] * cyw + v[2] * sy, z0 = v[2] * cyw - v[0] * sy;
        const y = v[1] * cp - z0 * sp, z = v[1] * sp + z0 * cp, s = 3.6 / (3.6 - z * grow);
        out.x = gx + x * R * grow * s * 0.96; out.y = gy - y * R * grow * s * 0.96; out.z = z;
        return out;
      };

      // the model, a sheet leaning away behind the headline
      const turn = -0.46 + lean.x * 0.05, tilt = 0.62 + lean.y * 0.04;
      const unit = narrow ? width / 6.5 : clamp(width / 11.4, 92, 150);
      const mx = narrow ? width * 0.5 : width * 0.33, my = narrow ? height * 0.42 : height * 0.5;
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
        const u = (c - (COLS - 1) / 2) * unit, v = (r - (ROWS - 1) / 2) * unit * 0.86;
        const lift = Math.sin(c * 0.62 + t * 0.32) * 17 + Math.cos(r * 0.8 + c * 0.3 - t * 0.24) * 13;
        const x = u * Math.cos(turn) - v * Math.sin(turn), d = u * Math.sin(turn) + v * Math.cos(turn);
        const y = d * Math.sin(tilt) - lift, z = d * Math.cos(tilt), s = 1150 / (1150 - z);
        const p = nodes[c * ROWS + r];
        p.x = mx + (x + lean.x * 16) * s; p.y = my + (y + lean.y * 10) * s; 
        // fainter in the distance, and gone where the globe begins
        p.z = clamp((z + 420) / 900); p.show = (0.25 + 0.75 * p.z) * ease(clamp((Math.hypot(p.x - gx, p.y - gy) - R * 0.98) / (R * 0.3)));
      }
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
        const i = c * ROWS + r, p = nodes[i], lit = learned[i], near = p.show!;
        if (c < COLS - 1) for (let k = -1; k <= 1; k++) {
          if (r + k < 0 || r + k >= ROWS) continue;
          const j = (c + 1) * ROWS + r + k, q = nodes[j], w = weights[i * 3 + k + 1], far = q.show!;
          // now and then a signal runs along a connection toward the globe
          const run = (t * 0.16 * (0.6 + w) + w * 7.3 + i * 0.137) % 1, on = w > 0.86 && run < 0.32 ? run / 0.32 : -1;
          line(p.x, p.y, q.x, q.y, 0.5, VIOLET, near * (0.08 + 0.27 * w), far * (0.08 + 0.27 * w));
          const both = Math.min(lit, learned[j]);
          if (both > 0.02) line(p.x, p.y, q.x, q.y, 0.55 + both * 0.35, LIME, both * 0.75 * near, both * 0.75 * far);
          if (on >= 0) {
            const a = clamp(on - 0.3), b = clamp(on);
            line(mix(p.x, q.x, a), mix(p.y, q.y, a), mix(p.x, q.x, b), mix(p.y, q.y, b), 0.8, PALE, 0, 0.75 * near);
          }
        }
        dot(p.x, p.y, 1.3 + p.z * 1.5, VIOLET, near);
        if (lit > 0.02) { dot(p.x, p.y, 1.6 + p.z * 1.6 + lit, LIME, lit); dot(p.x, p.y, 15, LIME, lit * 0.45, 1); }
      }

      // the globe
      dot(gx, gy, R * 1.5, [0.31, 0.25, 0.75], 0.34, 1);
      const A: P = { x: 0, y: 0, z: 0 }, B: P = { x: 0, y: 0, z: 0 };
      for (const ring of rings) for (let i = 1; i < ring.length; i++) {
        place(ring[i - 1], A); place(ring[i], B);
        line(A.x, A.y, B.x, B.y, 0.5, VIOLET, A.z > 0 ? 0.13 + 0.05 * A.z : 0.045);
      }
      land.forEach((v, i) => place(v, spots[i]));
      for (const [a, b] of joined) {
        const p = spots[a], q = spots[b], z = Math.min(p.z, q.z);
        line(p.x, p.y, q.x, q.y, 0.5, VIOLET, z > 0 ? 0.14 + 0.34 * z : 0.05);
      }
      for (const p of spots) dot(p.x, p.y, p.z > 0 ? 1 + 0.75 * p.z : 0.8, VIOLET, p.z > 0 ? 0.4 + 0.6 * p.z : 0.1);
      // people at work: a soft lime light that comes and goes
      people.forEach((i, n) => {
        const on = Math.pow(0.5 + 0.5 * Math.sin(t * (0.5 + (n % 7) * 0.09) + n * 2.4), 10);
        if (spots[i].z > 0) { dot(spots[i].x, spots[i].y, 1.9, LIME, on * 0.9); dot(spots[i].x, spots[i].y, 9, LIME, on * 0.4, 1); }
      });
      // raw data drifting in from every side
      for (const s of streaks) {
        const run = (t * s.rate + s.phase) % 1, far = R * (1.62 - 0.52 * run), size = R * (0.05 + 0.07 * s.depth);
        const x = Math.cos(s.angle), y = Math.sin(s.angle), show = Math.sin(run * Math.PI) * (0.25 + 0.5 * s.depth);
        line(gx + x * (far + size), gy + y * (far + size), gx + x * far, gy + y * far, 0.5, PALE, 0, show);
      }

      // the work itself
      const wake: { node: number; age: number }[] = [];
      for (const job of jobs) {
        let age = t - job.start;
        const tag = tags[job.lane];
        if (age >= ROUND) {
          // pick somebody facing us, away from the other two, and a node just past the headline
          const free = people.filter((i) => spots[i].z > 0.45 && jobs.every((o) => o === job || o.person < 0 || Math.hypot(spots[i].x - spots[o.person].x, spots[i].y - spots[o.person].y) > R * 0.42));
          const nodesNear = nodes.map((_, i) => i).filter((i) => {
            const p = nodes[i];
            return narrow ? p.y > height * 0.45 && p.y < height * 0.66 && p.x > 20 && p.x < width - 20
              : p.y > 60 && p.y < height - 40 && p.show! > 0.3 && p.x < cx && (p.x > width * 0.46 || (p.x > width * 0.2 && p.y > height * 0.8));
          });
          if (!free.length || !nodesNear.length) continue;
          job.person = free[Math.floor(Math.random() * free.length)];
          job.from = nodesNear[Math.floor(Math.random() * nodesNear.length)];
          job.task = nextTask++ % TASKS.length;
          job.start = t; age = 0;
          if (tag) tag.children[0].textContent = TASKS[job.task][0];
        }
        if (job.person < 0) continue;
        const p = nodes[job.from], q = spots[job.person];
        const bend = { x: (p.x + q.x) / 2, y: Math.min(p.y, q.y) - 70 - Math.abs(p.x - q.x) * 0.12 };
        const on = (u: number) => ({ x: (1 - u) ** 2 * p.x + 2 * u * (1 - u) * bend.x + u * u * q.x, y: (1 - u) ** 2 * p.y + 2 * u * (1 - u) * bend.y + u * u * q.y });
        const fly = (u: number, c: number[], back: boolean) => {
          const head = ease(clamp(u)), tail = 0.3;
          for (let i = 0; i < 16; i++) {
            const a = clamp(head - tail * (1 - i / 16)), b = clamp(head - tail * (1 - (i + 1) / 16));
            if (b <= a) continue;
            const s = on(back ? 1 - a : a), e = on(back ? 1 - b : b);
            line(s.x, s.y, e.x, e.y, 0.9, c, (i / 16) * 0.95, ((i + 1) / 16) * 0.95);
          }
          const h = on(back ? 1 - head : head);
          dot(h.x, h.y, 2.4, c, 1); dot(h.x, h.y, 17, c, 0.65, 1);
        };
        const asked = age - ASK, decided = asked - LOOK, returned = decided - DECIDED, home = returned - BACK;
        if (age < ASK) { fly(age / ASK, PALE, false); dot(p.x, p.y, 3, PALE, 1 - age / ASK); }
        if (asked >= 0 && returned < 0.35) {
          // the box a labelling tool draws: it closes in on the point, then turns lime with the answer
          const open = ease(clamp(asked / 0.4)), leave = 1 - clamp(returned / 0.35), color = decided >= 0 ? LIME : PALE;
          const w = mix(46, 21, open), h = mix(38, 16, open), a = open * leave;
          for (const [x0, y0, x1, y1] of [[-w, -h, w, -h], [w, -h, w, h], [w, h, -w, h], [-w, h, -w, -h]]) line(q.x + x0, q.y + y0, q.x + x1, q.y + y1, 0.75, color, a * 0.95);
          for (const x of [-w, w]) for (const y of [-h, h]) dot(q.x + x, q.y + y, 2.1, color, a);
          dot(q.x, q.y, 2.6, color, a); dot(q.x, q.y, 24, color, a * 0.4, 1);
          if (decided >= 0 && decided < 0.8) {
            const r = 14 + decided * 62, f = (1 - decided / 0.8) * 0.8;
            for (let i = 0; i < 36; i++) { const m = (i * Math.PI) / 18, n = ((i + 1) * Math.PI) / 18; line(q.x + Math.cos(m) * r, q.y + Math.sin(m) * r, q.x + Math.cos(n) * r, q.y + Math.sin(n) * r, 0.7, LIME, f); }
          }
        }
        if (tag) {
          const show = clamp((asked - 0.2) / 0.25) * (1 - clamp((returned + 0.05) / 0.25)), done = decided >= 0;
          if (done !== (tag.dataset.done === "")) { if (done) { tag.dataset.done = ""; tag.children[0].textContent = TASKS[job.task][1]; } else { delete tag.dataset.done; tag.children[0].textContent = TASKS[job.task][0]; } }
          tag.style.opacity = String(show);
          if (show > 0) tag.style.transform = `translate(${Math.round(clamp(q.x - 22, 8, width - tag.offsetWidth - 8))}px,${Math.round(q.y - 17 - tag.offsetHeight)}px)`;
        }
        if (returned >= 0 && home < 0) fly(returned / BACK, LIME, true);
        if (home >= 0 && home < SPREAD) wake.push({ node: job.from, age: home });
      }
      // feedback spreading through the model from where it landed
      learned.fill(0);
      for (const { node, age } of wake) nodes.forEach((_, i) => {
        const c = Math.floor(i / ROWS) - Math.floor(node / ROWS), r = (i % ROWS) - (node % ROWS), d = Math.hypot(c, r);
        const wave = Math.exp(-((d - age * 2.7) ** 2) / 1.1) * Math.exp(-d * 0.16) * (1 - age / SPREAD);
        const rest = d < 0.5 ? 1 - age / SPREAD : 0;
        learned[i] = Math.max(learned[i], wave, rest);
      });

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, shapes, 0, count * SIZE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      const step = Math.min((now - last) / 1000, 0.1);
      last = now;
      clock += step * SPEED;
      for (const k of ["x", "y"] as const) lean[k] += (aim[k] * MOUSE - lean[k]) * (1 - Math.exp(-step * 3));
      draw();
    };
    const run = () => {
      cancelAnimationFrame(request);
      if (seen && !document.hidden && !still.matches) { last = performance.now(); request = requestAnimationFrame(loop); }
    };
    const fit = () => {
      const size = hero.getBoundingClientRect(), ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = size.width; height = size.height; narrow = width <= 940;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(program, "size"), width, height);
      gl.uniform1f(gl.getUniformLocation(program, "ratio"), ratio);
      draw();
      if (still.matches) { // hold one moment that shows the idea: a verdict just given
        jobs[0].start = clock - ROUND;
        draw();
        clock = jobs[0].start + ASK + LOOK + 0.35;
        draw();
      }
    };

    // start with the first question already on its way, and the others spaced out behind it
    clock = 57;
    jobs.forEach((job, i) => { job.start = clock - ROUND + 0.25 + (i * ROUND) / 3; });

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      aim.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      aim.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    const calm = () => { aim.x = aim.y = 0; };
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(request); };
    const sizes = new ResizeObserver(fit);
    sizes.observe(hero);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: "60px" });
    view.observe(canvas);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", calm);
    canvas.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(request);
      sizes.disconnect();
      view.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", calm);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, []);

  return (
    <div className="globe" ref={box} aria-hidden="true">
      <canvas ref={ref} />
      {[0, 1, 2].map((i) => <div className="globe-tag" key={i}><span /></div>)}
    </div>
  );
}

function mix(a: number, b: number, t: number) { return a + (b - a) * t; }
