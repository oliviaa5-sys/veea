// Public address of the site. Set NEXT_PUBLIC_SITE_URL (e.g. https://veea.ai) once you have a domain:
// share previews, the sitemap and canonical links need the real public address to work.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://veea-studio.ochre-quail-1563.chatgpt.site").replace(/\/$/, "");

export const SITE_NAME = "VEEA";
export const SITE_TITLE = "VEEA — Human intelligence for better AI";
export const SITE_DESCRIPTION =
  "VEEA is an AI data services company focused on human feedback, multimodal annotation, expert reasoning and model evaluation. Explore a pilot project with VEEA.";

export const KEYWORDS = [
  "AI data services",
  "human feedback",
  "RLHF data",
  "LLM evaluation",
  "multimodal annotation",
  "data annotation",
  "model evaluation",
  "expert reasoning",
  "fact verification",
  "speech evaluation",
  "AI quality assurance",
  "human-in-the-loop",
];

/** The VEEA "V" mark on a dark rounded square, used for the site icon. */
export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#101329"/><g transform="translate(8 9) scale(1.5)"><path d="M2 5h8l6 13L22 5h8L16 29z" fill="#8a73ff"/><path d="M10 5h6l3 7-3 6z" fill="#c7baff"/></g></svg>`;

/** The hero network graphic as a standalone SVG string, for generated images. */
export const NETWORK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520">
<defs>
<radialGradient id="core"><stop offset="0" stop-color="#e4dfff"/><stop offset=".35" stop-color="#a28cf8"/><stop offset="1" stop-color="#362b70"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#8c73ef" stop-opacity=".38"/><stop offset="1" stop-color="#8c73ef" stop-opacity="0"/></radialGradient>
</defs>
<circle cx="260" cy="260" r="240" fill="url(#halo)"/>
<g fill="none" stroke="#9b86f0" stroke-opacity=".4">
<circle cx="260" cy="260" r="188" stroke-dasharray="2 7"/><circle cx="260" cy="260" r="151"/><circle cx="260" cy="260" r="112" stroke-dasharray="5 8"/>
<ellipse cx="260" cy="260" rx="190" ry="85" transform="rotate(-30 260 260)"/><ellipse cx="260" cy="260" rx="190" ry="85" transform="rotate(32 260 260)"/><ellipse cx="260" cy="260" rx="190" ry="85" transform="rotate(90 260 260)"/>
</g>
<g fill="none" stroke="#b9a9ff" stroke-opacity=".85" stroke-width="1.6">
<path d="M72 260L141 171 260 260 361 115 448 260 260 260 380 350 260 447 260 260 120 377 72 260"/>
<path d="M260 72L260 260 141 171 120 377 380 350 361 115 260 72M448 260L380 350M260 447L120 377"/>
</g>
<g fill="#c2b1ff"><circle cx="72" cy="260" r="6"/><circle cx="141" cy="171" r="8"/><circle cx="361" cy="115" r="7"/><circle cx="448" cy="260" r="6"/><circle cx="380" cy="350" r="7"/><circle cx="260" cy="447" r="6"/><circle cx="120" cy="377" r="6"/><circle cx="260" cy="72" r="6"/></g>
<g fill="#d9f99d"><circle cx="185" cy="120" r="4"/><circle cx="406" cy="183" r="5"/><circle cx="334" cy="415" r="4"/><circle cx="100" cy="310" r="5"/></g>
<circle cx="260" cy="260" r="83" fill="#13152e" stroke="#a291ef" stroke-opacity=".8"/>
<circle cx="260" cy="260" r="67" fill="url(#core)"/>
<g fill="none" stroke="#f1ebff" stroke-opacity=".85" stroke-width="1.2"><path d="M260 201L312 230V289L260 319 208 289V230Z M260 201V319M208 230L312 289M312 230L208 289 M208 230L260 260 312 230M208 289L260 260 312 289"/><circle cx="260" cy="260" r="19"/></g>
<circle cx="260" cy="260" r="6" fill="#fff"/>
</svg>`;

export const svgDataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
