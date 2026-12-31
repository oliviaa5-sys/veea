"use client";

import { useState } from "react";

export default function Announce() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="announce" role="region" aria-label="Announcement">
      <span className="announce-inner">
        <span className="announce-static">Early research</span>
        <span className="announce-sep" aria-hidden="true" />
        <span>Shaping our first agenda</span>
      </span>
      <button className="announce-close" type="button" aria-label="Dismiss banner" onClick={() => setDismissed(true)}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
