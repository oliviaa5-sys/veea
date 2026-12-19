"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MODE_EVENT, type ContactMode } from "./ModeLink";

// Optional live form integration: set NEXT_PUBLIC_FORM_ENDPOINT to a real endpoint that accepts
// POSTed JSON and returns a 2xx status only when successful. Before enabling, add an appropriate
// privacy notice, consent where required, and server-side validation and abuse protection.
const FORM_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "";

type Result = { title: string; text: string; canSave: boolean } | null;

const KINDS: Record<ContactMode, string> = {
  client: "Project inquiry",
  talent: "Contributor interest",
};

export default function Contact() {
  const [mode, setMode] = useState<ContactMode>("client");
  const [result, setResult] = useState<Result>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const tabRefs = { client: useRef<HTMLButtonElement>(null), talent: useRef<HTMLButtonElement>(null) };
  const resultTextRef = useRef<HTMLPreElement>(null);

  const selectMode = (next: ContactMode, focus = false) => {
    setMode(next);
    setResult(null);
    setDraft("");
    setStatus("");
    if (focus) tabRefs[next].current?.focus();
  };

  // Links elsewhere on the page (ModeLink) switch the active tab.
  useEffect(() => {
    const onMode = (e: Event) => selectMode((e as CustomEvent<ContactMode>).detail);
    window.addEventListener(MODE_EVENT, onMode);
    return () => window.removeEventListener(MODE_EVENT, onMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTabKey = (e: KeyboardEvent, current: ContactMode) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next: ContactMode =
      e.key === "Home" ? "client" : e.key === "End" ? "talent" : current === "client" ? "talent" : "client";
    selectMode(next, true);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const kind = KINDS[mode];
    const fields = Object.fromEntries(
      [...new FormData(form).entries()].map(([k, v]) => [k, String(v).trim()]),
    );
    const text = `VEEA — ${kind}\n\n` + Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n");
    setDraft(text);
    setStatus("");
    setResult({ title: "Your draft is ready — not submitted", text, canSave: true });

    if (!FORM_ENDPOINT) return;
    setSubmitting(true);
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...fields }),
      });
      if (!response.ok) throw Error("Submission failed");
      setResult({ title: "Your inquiry has been submitted", text: "Thank you for your interest in VEEA.", canSave: false });
      form.reset();
    } catch {
      setResult({ title: "Could not submit — your draft is available to save", text, canSave: true });
    } finally {
      setSubmitting(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("Copied to clipboard.");
    } catch {
      const el = resultTextRef.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setStatus("Draft selected. Use your device’s Copy command.");
    }
  };

  const save = () => {
    const url = URL.createObjectURL(new Blob([draft], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "veea-inquiry.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const notice = (preview: string) =>
    FORM_ENDPOINT ? "Your information will be sent to VEEA for review. Do not include confidential data." : preview;

  return (
    <section className="section contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-intro">
          <div className="eyebrow"><span className="dot"></span> Get in touch</div>
          <h2>Let&apos;s build better AI, together.</h2>
          <p>Tell us what you&apos;re working on, what kind of human data you need, and what success looks like for your team.</p>
          <p className="note">VEEA is an emerging AI data services company. Engagements are subject to agreed scope, contributor availability and project requirements.</p>
        </div>
        <div className="form-card">
          <div className="tabs" role="tablist" aria-label="Inquiry type">
            {(["client", "talent"] as const).map((m) => (
              <button
                key={m}
                ref={tabRefs[m]}
                className="tab"
                id={`${m}-tab`}
                role="tab"
                aria-selected={mode === m}
                aria-controls={`${m}-panel`}
                tabIndex={mode === m ? 0 : -1}
                onClick={() => selectMode(m)}
                onKeyDown={(e) => onTabKey(e, m)}
              >
                {KINDS[m]}
              </button>
            ))}
          </div>

          <form id="client-panel" role="tabpanel" aria-labelledby="client-tab" hidden={mode !== "client"} onSubmit={onSubmit}>
            <div className="form-row">
              <div className="field"><label htmlFor="client-name">Full name *</label><input id="client-name" name="Name" autoComplete="name" required placeholder="Your name" /></div>
              <div className="field"><label htmlFor="client-email">Work email *</label><input id="client-email" name="Email" type="email" autoComplete="email" required placeholder="you@company.com" /></div>
            </div>
            <div className="field"><label htmlFor="company">Company *</label><input id="company" name="Company" autoComplete="organization" required placeholder="Company name" /></div>
            <div className="field">
              <label htmlFor="service">What can we help with? *</label>
              <select id="service" name="Service" required defaultValue="">
                <option value="">Select a service</option>
                <option>LLM evaluation &amp; feedback</option>
                <option>Multimodal annotation</option>
                <option>Expert &amp; scientific reasoning</option>
                <option>Factuality &amp; verification</option>
                <option>Speech &amp; audio evaluation</option>
                <option>Quality assurance &amp; auditing</option>
                <option>Other / multiple services</option>
              </select>
            </div>
            <div className="field"><label htmlFor="project">Project details *</label><textarea id="project" name="Project details" required placeholder="Scope, timeline, expected deliverables..." /></div>
            <button className="btn btn-dark submit" type="submit" disabled={submitting}>
              {FORM_ENDPOINT ? "Send project inquiry" : <>Prepare project inquiry <span aria-hidden="true">↗</span></>}
            </button>
            <p className="helper form-notice">{notice("Preview mode: this creates an inquiry you can copy or save. Nothing is sent or stored by VEEA.")}</p>
          </form>

          <form id="talent-panel" role="tabpanel" aria-labelledby="talent-tab" hidden={mode !== "talent"} onSubmit={onSubmit}>
            <div className="form-row">
              <div className="field"><label htmlFor="talent-name">Full name *</label><input id="talent-name" name="Name" autoComplete="name" required placeholder="Your name" /></div>
              <div className="field"><label htmlFor="talent-email">Email *</label><input id="talent-email" type="email" name="Email" autoComplete="email" required placeholder="you@example.com" /></div>
            </div>
            <div className="field">
              <label htmlFor="specialty">Area of expertise *</label>
              <select id="specialty" name="Expertise" required defaultValue="">
                <option value="">Select your expertise</option>
                <option>General AI evaluation</option>
                <option>Image / video / audio annotation</option>
                <option>STEM / scientific reasoning</option>
                <option>Factuality / research</option>
                <option>Speech and language</option>
                <option>Quality assurance</option>
                <option>Other</option>
              </select>
            </div>
            <div className="field"><label htmlFor="experience">Relevant experience *</label><textarea id="experience" name="Experience" required placeholder="Tell us about your background and interests. Please do not include confidential client or employer information." /></div>
            <button className="btn btn-dark submit" type="submit" disabled={submitting}>
              {FORM_ENDPOINT ? "Submit expression of interest" : <>Prepare expression of interest <span aria-hidden="true">↗</span></>}
            </button>
            <p className="helper form-notice">{notice("Preview mode: this creates a draft you can copy or save. No application is submitted.")}</p>
          </form>

          <div id="result" className="result" hidden={!result} aria-live="polite">
            <strong id="result-title">{result?.title ?? "Your draft is ready"}</strong>
            <pre id="result-text" ref={resultTextRef}>{result?.text}</pre>
            <div className="actions" style={{ marginTop: 8 }}>
              <button className="btn btn-dark" id="copy" type="button" hidden={!result?.canSave} onClick={copy}>Copy draft</button>
              <button className="btn btn-secondary" id="save" type="button" hidden={!result?.canSave} onClick={save}>Save as text</button>
            </div>
            <p className="helper" id="copy-status" role="status">{status}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
