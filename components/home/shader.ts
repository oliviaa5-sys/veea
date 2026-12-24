// Small helper shared by the two animated backgrounds: one full-size fragment shader on one canvas.
// It draws only while the canvas is on screen and the tab is visible, and holds a still frame
// for people who prefer less motion. Without WebGL it does nothing and the CSS background stays.

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// Folds of cloth, shared by both shaders so they move alike.
// Returns: x = how close to the crest (0…1), y = which side of the fold, z = slow drift along it.
export const FOLDS = `
precision highp float;
uniform vec2 size;    // canvas, in CSS pixels
uniform float ratio;  // device pixels per CSS pixel
uniform float t;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float light(vec3 c){ return dot(pow(c, vec3(2.2)), vec3(.2126,.7152,.0722)); }
vec2 pixel(){ return vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio; }

vec3 folds(vec2 px){
  vec2 q = mat2(.68,-.73,.73,.68) * ((px - size * .5) / 620.);
  float a = q.x * 1.9 + .75 * sin(q.y * .95 + t * .21) + .32 * sin(q.x * 1.7 - q.y * 1.5 - t * .16) + t * .11;
  float w = a * 1.7 + .75 * sin(a * 1.7);
  return vec3(.5 + .5 * sin(w), cos(w), .5 + .5 * sin(q.y * 1.3 - a * .6 + t * .13));
}`;

export type Scene = {
  gl: WebGLRenderingContext;
  at: (name: string) => WebGLUniformLocation | null;
};

export function runShader(
  canvas: HTMLCanvasElement,
  fragment: string,
  options: {
    watch: Element[]; // re-measure when any of these change size
    measure: (scene: Scene) => { width: number; height: number };
    frame?: (scene: Scene, seconds: number) => void; // extra uniforms, every frame
    fps?: number;
    speed?: number; // 1 is normal, 0 holds it still
  },
) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return () => {};

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const scene: Scene = { gl, at: (name) => gl.getUniformLocation(program, name) };
  const time = scene.at("t");
  const gap = 1000 / (options.fps ?? 30) - 2;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let clock = 14, last = 0, request = 0, seen = false;

  const draw = (step: number) => {
    gl.uniform1f(time, clock);
    options.frame?.(scene, step);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.ready = "";
  };
  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    if (now - last < gap) return;
    const step = Math.min((now - last) / 1000, 0.1);
    last = now;
    clock += step * (options.speed ?? 1);
    draw(step);
  };
  const run = () => {
    cancelAnimationFrame(request);
    if (seen && !document.hidden && !still.matches) request = requestAnimationFrame(loop);
  };
  const fit = () => {
    const { width, height } = options.measure(scene);
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(scene.at("size"), width, height);
    gl.uniform1f(scene.at("ratio"), ratio);
    draw(0);
  };

  const sizes = new ResizeObserver(fit);
  options.watch.forEach((el) => sizes.observe(el));
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: "80px" });
  view.observe(canvas);
  const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(request); delete canvas.dataset.ready; };
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
  return () => {
    cancelAnimationFrame(request);
    sizes.disconnect();
    view.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    document.removeEventListener("visibilitychange", run);
    still.removeEventListener("change", run);
  };
}

/** Where each element sits inside `box`, as left, top, right, bottom. Unused slots are far off screen. */
export function rects(box: DOMRect, elements: Iterable<Element>, slots: number) {
  const out = new Float32Array(slots * 4).fill(-1e4);
  [...elements].slice(0, slots).forEach((el, i) => {
    const b = el.getBoundingClientRect();
    out.set([b.left - box.left, b.top - box.top, b.right - box.left, b.bottom - box.top], i * 4);
  });
  return out;
}
