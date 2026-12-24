"use client";

import { useEffect, useRef } from "react";
import { FOLDS, runShader } from "@/lib/shader";

// Settings
const GRAIN = 0.42; // 0 is perfectly smooth
const GLITTER = 1; // tiny specks that catch the light. 0 turns them off, 2 is twice as bright
const SPEED = 1; // 0 freezes everything, 2 is twice as fast

const FRAGMENT = `${FOLDS}
uniform float grain;
uniform float glitter;

const vec3 BLACK    = vec3(.004,.004,.010);  // the valleys
const vec3 SOOT     = vec3(.022,.026,.058);  // #06070f, between the two
const vec3 MIDNIGHT = vec3(16.,19.,41.) / 255.;  // #101329, the brightest this ever gets

void main(){
  vec2 px = pixel();
  // mirrored, so folds fall from upper left to lower right, and packed closer so one is always in view
  vec2 at = (vec2(size.x - px.x, px.y) - size * .5) * 1.45 + size * .5;
  vec3 f = folds(at);
  float body = smoothstep(.03, .50, f.x);               // broad, soft side of each fold
  float crest = smoothstep(.34, .80, f.x + .12 * f.y);  // the lit band along the top
  vec3 c = mix(BLACK, SOOT, body);
  c = mix(c, MIDNIGHT, crest * (.80 + .20 * f.z));
  // the grain only ever darkens, so nothing passes MIDNIGHT
  float n = hash(floor(gl_FragCoord.xy) + .5);
  c *= 1. - grain * n * n * (.4 + .6 * body);

  // glitter: pinpoint specks scattered over the lit folds, each one catching the light now and then
  vec2 speck = floor(px / 1.25);
  float h = hash(speck + 11.), h2 = hash(speck + 83.);
  float catching = pow(.5 + .5 * sin(t * (.6 + 1.6 * h2) + h2 * 60.), 6.);
  float size = smoothstep(.9925, 1., h);                 // rare, and most of them faint
  c += vec3(.56, .60, .80) * glitter * size * size * catching * (.05 + .95 * crest);

  gl_FragColor = vec4(c, 1.);
}`;

/** Hero background: black folds of cloth with a fine grain and a little glitter. The folds never go brighter than the site's midnight, #101329. */
export default function HeroBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.closest(".hero");
    if (!hero) return;
    return runShader(canvas, FRAGMENT, {
      watch: [hero],
      speed: SPEED,
      measure: ({ gl, at }) => {
        gl.uniform1f(at("grain"), GRAIN);
        gl.uniform1f(at("glitter"), GLITTER);
        const box = hero.getBoundingClientRect();
        return { width: box.width, height: box.height };
      },
    });
  }, []);

  return <canvas className="night" ref={ref} aria-hidden="true" />;
}
