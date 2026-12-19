"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Current year: a fixed value in the static HTML, the real year once the page loads. */
export default function Year() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => 2026,
  );
  return <span id="year">{year}</span>;
}
