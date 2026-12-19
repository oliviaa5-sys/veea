"use client";

import type { ReactNode } from "react";

export type ContactMode = "client" | "talent";

export const MODE_EVENT = "veea:contact-mode";

/** Link to #contact that also switches the contact form to the given tab. */
export default function ModeLink({
  mode,
  className,
  children,
  onClick,
}: {
  mode: ContactMode;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <a
      className={className}
      href="#contact"
      onClick={() => {
        window.dispatchEvent(new CustomEvent<ContactMode>(MODE_EVENT, { detail: mode }));
        onClick?.();
      }}
    >
      {children}
    </a>
  );
}
