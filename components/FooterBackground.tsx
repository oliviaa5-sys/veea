"use client";

import { useEffect, useRef } from "react";
import { FOLDS, runShader } from "@/lib/shader";

const SHARPNESS = 1; // 0 is soft and hazy, 1 is crisp folds with full colour
const GRAIN = 0.06; // 0 is perfectly smooth

const FRAGMENT = `${FOLDS}
uniform vec4 text;    // the pilot copy: left, top, right, bottom. Far off screen on pages without it
uniform float foot;   // where the footer starts
uniform float sharp;
uniform float grain;

const vec3 NIGHT  = vec3(.063,.075,.161);  // #101329, the site's navy
const vec3 INDIGO = vec3(.306,.231,.773);  // #4e3bc5, the site's accent
const vec3 VIOLET = vec3(.725,.663,1.);    // #b9a9ff, the site's lavender
const vec3 ORCHID = vec3(.80,.56,1.);      // lavender leaning pink, for the sheen
const vec3 SKY    = vec3(.50,.62,1.);      // lavender leaning blue, for the sheen

void main(){
  vec2 px = pixel();
  vec3 f = folds(px);
  float fold = f.x, edge = f.y, drift = f.z;

  // Text always wins: near the pilot copy and through the footer the pale tones drop out
  // and the folds stay deep indigo. A brightness cap backs that up.
  vec2 away = max(max(text.xy - px, px - text.zw), 0.);
  float open = smoothstep(0., 1., smoothstep(-40., 380., length(away)));
  float low = smoothstep(foot - 220., foot + 60., px.y);

  vec3 deep = NIGHT * mix(1., .72, sharp);
  vec3 indigo = mix(INDIGO, vec3(.300, .196, .860), sharp);
  vec3 sheen = mix(mix(SKY, VIOLET, smoothstep(.0, .55, drift)), ORCHID, smoothstep(.6, 1., drift));
  vec3 c = mix(deep, indigo, smoothstep(mix(.06, .16, sharp), mix(.72, .64, sharp), fold) * mix(1., .52, low));
  c = mix(c, sheen, smoothstep(mix(.55, .66, sharp), mix(1., .97, sharp), fold) * mix(.03, .92, open) * (1. - .93 * low));
  c = mix(c, ORCHID, smoothstep(.3, .75, fold) * smoothstep(.35, 1., edge) * .20 * open * (1. - low));
  c = mix(c, vec3(.96, .94, 1.), pow(fold, 22.) * .5 * sharp * mix(.06, 1., open) * (1. - low));   // crisp highlight on the crest

  float cap = mix(mix(.085, .55, open), .055, low);
  c *= pow(min(1., cap / max(light(c), 1e-4)), 1. / 2.2);
  c += (hash(floor(gl_FragCoord.xy) + .5) - .5) * grain * (.25 + 1.5 * sqrt(light(c)));
  gl_FragColor = vec4(c, 1.);
}`;

/**
 * The slow indigo and lavender gradient behind the footer on every page.
 * On the homepage it reaches up behind the pilot section too, so the two read as one piece.
 */
export default function FooterBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const footer = canvas.closest(".footer");
    if (!footer) return;
    const pilot = document.querySelector(".pilot");
    const copy = document.querySelector(".pilot-inner > *");
    return runShader(canvas, FRAGMENT, {
      watch: pilot ? [pilot, footer] : [footer],
      measure: ({ gl, at }) => {
        const end = footer.getBoundingClientRect();
        const box = (pilot ?? footer).getBoundingClientRect();
        const words = copy?.getBoundingClientRect();
        const height = end.bottom - box.top;
        canvas.style.height = `${height}px`;
        if (words) gl.uniform4f(at("text"), words.left - box.left, words.top - box.top, words.right - box.left, words.bottom - box.top);
        else gl.uniform4f(at("text"), -1e4, -1e4, -1e4, -1e4);
        gl.uniform1f(at("foot"), pilot ? end.top - box.top : -60); // without a pilot section, all of it is footer
        gl.uniform1f(at("sharp"), SHARPNESS);
        gl.uniform1f(at("grain"), GRAIN);
        return { width: box.width, height };
      },
    });
  }, []);

  return <canvas className="silk" ref={ref} aria-hidden="true" />;
}
