"use client";

import { useState, type FormEvent } from "react";

/**
 * Sign-in / sign-up card shown on the workspace gate.
 * Placeholder auth: any non-empty input is accepted as the "email".
 * "Continue with Google" is intentionally inactive for now.
 */
export default function AuthCard({
  mode,
  allowSignup,
  onContinue,
}: {
  mode: "signin" | "signup";
  allowSignup: boolean;
  onContinue: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const signup = mode === "signup";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onContinue(email.trim());
  }

  return (
    <>
      <h1>{signup ? "Sign up for Mauliv" : "Sign in to Mauliv"}</h1>
      <form className="auth-form" onSubmit={submit}>
        <label>
          Email
          <input
            type="text"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="button auth-btn" type="submit">
          {signup ? "Continue" : "Continue with email"}
        </button>
      </form>
      <div className="auth-or">
        <span>OR</span>
      </div>
      {/* Inactive until Google sign-in is wired up: clicking does nothing. */}
      <button className="button secondary auth-btn" type="button" aria-disabled="true">
        <GoogleMark /> Continue with Google
      </button>
      {signup ? (
        <p className="auth-switch">
          Already have an account? <a href="/contributor">Sign in</a>
        </p>
      ) : (
        allowSignup && (
          <p className="auth-switch">
            Don&apos;t have an account? <a href="/contributor/signup">Sign up</a>
          </p>
        )
      )}
    </>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}
