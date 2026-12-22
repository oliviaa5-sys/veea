"use client";

import { useEffect, useState } from "react";

// "Built around" stays static; these cycle: one lifts out, then the next rises in.
const PHRASES = ["Human judgment", "Multimodal data", "Expert reasoning"];
const INTERVAL_MS = 4200;

export default function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [tick, setTick] = useState(0);
  const i = tick % PHRASES.length;
  const prev = tick > 0 ? (tick - 1) % PHRASES.length : -1;

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), INTERVAL_MS);
    return () => clearInterval(t);
  }, []);

  if (dismissed) return null;

  return (
    <div className="announce" role="region" aria-label="Announcement">
      <span className="announce-inner">
        <span className="announce-static">Built around</span>
        <span className="announce-sep" aria-hidden="true" />
        {/* all phrases are stacked in one grid cell, so the rotator width is fixed
            to the widest phrase and "Built around" never shifts position */}
        <span className="announce-rotator">
          {PHRASES.map((p, idx) => (
            <span
              className={"announce-phrase" + (idx === i ? " active" : idx === prev ? " leaving" : "")}
              key={p}
              aria-hidden={idx !== i}
            >
              {p}
            </span>
          ))}
        </span>
      </span>
      <button className="announce-close" type="button" aria-label="Dismiss banner" onClick={() => setDismissed(true)}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
