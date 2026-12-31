// Public address of the site. Set NEXT_PUBLIC_SITE_URL (e.g. https://Mauliv.ai) once you have a domain:
// share previews, the sitemap and canonical links need the real public address to work.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://Mauliv-studio.ochre-quail-1563.chatgpt.site").replace(/\/$/, "");

export const SITE_NAME = "Mauliv";
export const SITE_DESCRIPTION =
  "Mauliv is an AI data services company focused on human feedback, multimodal annotation, expert reasoning and model evaluation. Explore a pilot project with Mauliv.";

// Where "For businesses" in the header goes: the Mauliv Health site in mauliv-health/, which runs as its own app.
// On your computer that is port 3001; everywhere else it is mauliv.com.
export const HEALTH_URL = process.env.NODE_ENV === "development" ? "http://localhost:3001" : "https://mauliv.com";
