"use client";

import { useEffect, useState, type ChangeEvent, type Dispatch, type KeyboardEvent, type ReactNode, type SetStateAction } from "react";
import { FileText, Plus, X } from "lucide-react";
import { editProfile, type State } from "../data";

export type Profile = State["profile"];
export type Draft = Record<string, string>;
export type PortalProps = {
  data: State;
  identity: { name: string; email: string };
  country: string;
  demo: boolean;
  saving: boolean;
  endpoint: string;
  save: (change: (s: State) => State, message: string) => boolean;
  act: (action: string, body: any, track?: string, token?: string) => Promise<string>;
  signOut: () => void;
};

export const COUNTRY: Record<string, string> = { US: "United States", CA: "Canada" };
export const verified = (p: Profile) => p.status === "Approved" && !!p.personaVerified && !!p.matches && !!p.resume;

/* One list drives the tabs, the fields and the setup checklist on the home page.
   Every value is stored on the profile as a string; multiple choices are joined with ", ". */
type Field = {
  name: string;
  label: string;
  type?: "text" | "tel" | "url" | "date" | "number" | "textarea" | "select" | "checks" | "switches" | "languages";
  options?: string[];
  needed?: boolean; // part of what a screener checks
  hint?: string;
  wide?: boolean;
  fallback?: string;
};
type Group = { title: string; note?: string; fields?: Field[]; custom?: "resume" | "country" | "avatar" | "identity" | "payout" | "email" | "data" | "always" };
type Tab = { id: string; label: string; title: string; note: string; groups: Group[] };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LEVELS = ["Native", "Fluent", "Advanced", "Intermediate"];

export const TABS: Tab[] = [
  { id: "resume", label: "Resume", title: "Resume and experience", note: "Screeners compare these details with your ID and your assessments.", groups: [
    { title: "Resume", note: "PDF, up to 5 MB.", custom: "resume" },
    { title: "About you", fields: [
      { name: "name", label: "Legal name", needed: true, hint: "As shown on your ID" },
      { name: "phone", label: "Phone number", type: "tel", needed: true },
      { name: "linkedin", label: "LinkedIn or portfolio", type: "url", hint: "https://", wide: true },
    ] },
    { title: "Experience", fields: [
      { name: "expertise", label: "Main area of expertise", type: "select", needed: true, options: ["General AI evaluation", "Image / video / audio annotation", "STEM / scientific reasoning", "Factuality / research", "Speech and language", "Quality assurance", "Other"] },
      { name: "years", label: "Years of experience", type: "select", needed: true, options: ["Less than 1", "1–2", "3–5", "6–10", "More than 10"] },
      { name: "education", label: "Highest education", type: "select", wide: true, options: ["High school", "Some college", "Bachelor's degree", "Master's degree", "Doctorate", "Professional qualification"] },
      { name: "experience", label: "Relevant experience", type: "textarea", needed: true, wide: true, hint: "What have you worked on, and what do you know well?" },
    ] },
  ] },
  { id: "skills", label: "Skills & languages", title: "Skills and languages", note: "These decide which projects we suggest to you first.", groups: [
    { title: "Languages", note: "Add each language you can work in and how well you know it.", fields: [{ name: "languages", label: "Languages", type: "languages", needed: true, wide: true }] },
    { title: "Data you can work with", fields: [{ name: "dataTypes", label: "Data types", type: "checks", needed: true, wide: true, options: ["Text", "Images", "Video", "Audio and speech", "Code", "Documents"] }] },
    { title: "Tasks you've done before", fields: [{ name: "tasks", label: "Tasks", type: "checks", wide: true, options: ["Ranking AI responses", "Fact checking", "Labeling and tagging", "Transcription", "Translation", "Prompt writing", "Rubric writing", "Safety testing"] }] },
    { title: "Subjects and tools", fields: [
      { name: "skills", label: "Subjects you know in depth", hint: "Organic chemistry, contract law" },
      { name: "tools", label: "Annotation tools you've used", hint: "Label Studio, CVAT" },
    ] },
  ] },
  { id: "location", label: "Location & work authorization", title: "Location and work authorization", note: "Some projects are limited to certain places for legal or language reasons.", groups: [
    { title: "Where you live", custom: "country", fields: [
      { name: "region", label: "State or province", needed: true },
      { name: "city", label: "City", needed: true },
      { name: "timezone", label: "Time zone", needed: true, wide: true },
    ] },
    { title: "Work authorization", fields: [
      { name: "authorization", label: "Are you allowed to do paid contract work here?", type: "select", needed: true, options: ["Yes", "No", "Not sure"] },
      { name: "workplace", label: "Will you do all your work from this country?", type: "select", options: ["Yes", "No"] },
    ] },
  ] },
  { id: "availability", label: "Availability", title: "Availability", note: "Changing this doesn't affect contracts you've already accepted.", groups: [
    { title: "Hours", fields: [
      { name: "hours", label: "Hours per week", type: "select", needed: true, options: ["Under 10", "10–20", "20–30", "More than 30"] },
      { name: "start", label: "Earliest start date", type: "date", needed: true },
    ] },
    { title: "Schedule", fields: [
      { name: "days", label: "Days you can work", type: "checks", wide: true, options: DAYS },
      { name: "window", label: "Best time of day", type: "select", options: ["Mornings", "Afternoons", "Evenings", "Nights", "Flexible"] },
    ] },
  ] },
  { id: "preferences", label: "Work preferences", title: "Work preferences", note: "We use these to suggest roles. You can still apply for any other role.", groups: [
    { title: "Projects", fields: [
      { name: "projectTypes", label: "Project types", type: "checks", wide: true, options: ["General AI", "Multimodal AI", "Expert AI"] },
      { name: "contractTypes", label: "Contract types", type: "checks", wide: true, options: ["Hourly", "Fixed term"] },
      { name: "minRate", label: "Lowest hourly rate you'd accept (USD)", type: "number" },
    ] },
    { title: "Sensitive content", note: "Some safety projects include upsetting material. Choose only what you're comfortable reviewing.", fields: [{ name: "sensitive", label: "I'm willing to review", type: "checks", wide: true, options: ["Violence", "Hate speech", "Adult content", "Medical images"] }] },
    { title: "Equipment", fields: [{ name: "equipment", label: "What you have", type: "checks", wide: true, options: ["Windows computer", "Mac", "Android phone", "iPhone", "Headphones", "Good microphone"] }] },
  ] },
  { id: "communications", label: "Communications", title: "Communications", note: "Choose what we contact you about.", groups: [
    { title: "Email", custom: "always", fields: [{ name: "notify", label: "Email me about", type: "switches", wide: true, fallback: "New roles that match my profile, Steps I haven't finished", options: ["New roles that match my profile", "Steps I haven't finished", "VEEA news and guides"] }] },
    { title: "Urgent messages", note: "For example, a deadline that changes at short notice.", fields: [{ name: "urgent", label: "Reach me by", type: "select", options: ["Email", "Phone call", "Text message"] }] },
  ] },
  { id: "account", label: "Account", title: "Account", note: "Your photo, verification, payouts and sign-in.", groups: [
    { title: "Photo", custom: "avatar" },
    { title: "Identity check", note: "The last step before you can start paid work.", custom: "identity" },
    { title: "Payouts", note: "How you receive your earnings.", custom: "payout" },
    { title: "Sign-in email", custom: "email" },
    { title: "Your data", custom: "data" },
  ] },
];

const neededIn = (id: string) => TABS.find((t) => t.id === id)!.groups.flatMap((g) => g.fields || []).filter((f) => f.needed);
const filled = (p: Profile, id: string) => neededIn(id).every((f) => !!p[f.name]);

/** What a contributor has to finish before they can be verified, in order. */
export const STEPS: { label: string; tab: string; done: (p: Profile) => boolean }[] = [
  { label: "Upload your resume", tab: "resume", done: (p) => !!p.resume },
  { label: "Details and experience", tab: "resume", done: (p) => filled(p, "resume") },
  { label: "Skills and languages", tab: "skills", done: (p) => filled(p, "skills") },
  { label: "Location and work authorization", tab: "location", done: (p) => filled(p, "location") },
  { label: "Availability", tab: "availability", done: (p) => filled(p, "availability") },
  { label: "Identity check", tab: "account", done: verified },
];

export function Avatar({ profile, name }: { profile: Profile; name: string }) {
  return <span className="pt-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : name[0]?.toUpperCase()}</span>;
}

/* ---------- page ---------- */

export default function ProfilePage(props: PortalProps & { focus: string; draft: Draft; setDraft: Dispatch<SetStateAction<Draft>> }) {
  const { data, identity, save, saving, focus, draft, setDraft } = props;
  const p = data.profile;
  const tab = TABS.find((t) => t.id === focus) || TABS[0];
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // remounts the language rows after "Discard"
  const dirty = Object.keys(draft).length > 0;

  const saved = (f: Field): string => p[f.name] ?? (f.name === "timezone" ? zone : f.fallback) ?? "";
  const change = (f: Field, value: string) => {
    setError("");
    setDraft((d) => {
      const next = { ...d, [f.name]: value };
      if (value === saved(f)) delete next[f.name];
      return next;
    });
  };
  function commit() {
    if (draft.linkedin && !/^https?:\/\/\S+\.\S+/.test(draft.linkedin)) {
      location.hash = "Profile/resume";
      return setError("Your LinkedIn or portfolio link should start with https://");
    }
    if (save((s) => ({ ...s, profile: editProfile(s.profile, { timezone: p.timezone || zone, ...draft }, identity.email) }), "Profile saved.")) setDraft({});
  }
  function onTabKey(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length];
    location.hash = "Profile/" + next.id;
    document.getElementById("profile-tab-" + next.id)?.focus();
  }
  // on narrow screens the tab bar scrolls sideways; keep the open tab in view
  useEffect(() => { document.getElementById("profile-tab-" + tab.id)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [tab.id]);
  const recheck = p.status === "Approved" && ["name", "expertise", "experience"].some((k) => k in draft);

  return <>
    <h1>Profile</h1>
    <div className="pt-tabs" role="tablist" aria-label="Profile" onKeyDown={onTabKey}>
      {TABS.map((t) => {
        const todo = STEPS.some((s) => s.tab === t.id && !s.done(p));
        return <button key={t.id} id={"profile-tab-" + t.id} role="tab" aria-selected={t === tab} aria-controls="profile-panel" tabIndex={t === tab ? 0 : -1} onClick={() => { location.hash = "Profile/" + t.id; }}>
          {t.label}{todo && <i className="pt-dot"><span className="visually-hidden">, needs details</span></i>}
        </button>;
      })}
    </div>
    <section className="pt-settings" id="profile-panel" role="tabpanel" aria-labelledby={"profile-tab-" + tab.id}>
      <header><h2>{tab.title}</h2><p>{tab.note}</p></header>
      <div>
        {tab.groups.map((g) => {
          // a group with a single set of choices doesn't repeat its title as a field label
          const only = g.fields?.length === 1 && ["checks", "languages"].includes(g.fields[0].type!) ? g.fields[0] : null;
          return <div className="pt-group" key={tab.id + g.title}>
          <h3>{g.title}{only?.needed && !(draft[only.name] ?? saved(only)) && <small>Required</small>}</h3>
          {g.note && <p>{g.note}</p>}
          {g.custom && <Custom kind={g.custom} {...props} />}
          {g.fields && <div className="pt-form">{g.fields.map((f) => <Control key={f.name + (f.type === "languages" ? version : "")} field={f} solo={f === only} value={draft[f.name] ?? saved(f)} onChange={(v) => change(f, v)} />)}</div>}
        </div>;
        })}
        {dirty && <div className="pt-savebar" role="region" aria-label="Unsaved changes">
          <p>{error ? <span className="pt-error" role="alert">{error}</span> : recheck ? "Saving this sends your profile back for review." : "You have unsaved changes."}</p>
          <button className="button secondary" onClick={() => { setDraft({}); setError(""); setVersion((v) => v + 1); }}>Discard</button>
          <button className="button" disabled={saving} onClick={commit}>Save changes</button>
        </div>}
      </div>
    </section>
  </>;
}

/* ---------- form controls ---------- */

function Control({ field: f, solo, value, onChange }: { field: Field; solo: boolean; value: string; onChange: (value: string) => void }) {
  const picked = value ? value.split(", ") : [];
  const toggle = (option: string) => onChange(f.options!.filter((o) => (o === option ? !picked.includes(o) : picked.includes(o))).join(", "));
  const required = f.needed && !value && <small>Required</small>;

  if (f.type === "languages") return <Languages value={value} onChange={onChange} />;
  if (f.type === "checks") return <fieldset className="wide"><legend className={solo ? "visually-hidden" : ""}>{f.label} {required}</legend><div className="pt-chips">
    {f.options!.map((o) => <label key={o}><input type="checkbox" checked={picked.includes(o)} onChange={() => toggle(o)} />{o}</label>)}
  </div></fieldset>;
  if (f.type === "switches") return <fieldset className="wide"><legend className="visually-hidden">{f.label}</legend>
    {f.options!.map((o) => <label className="pt-switch" key={o}>{o}<input type="checkbox" role="switch" checked={picked.includes(o)} onChange={() => toggle(o)} /></label>)}
  </fieldset>;

  const common = { value, onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  return <label className={f.wide ? "field wide" : "field"}>
    <span>{f.label} {required}</span>
    {f.type === "select" ? <select {...common}><option value="">Choose one</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
      : f.type === "textarea" ? <textarea {...common} rows={5} maxLength={4000} placeholder={f.hint} />
      : <input {...common} type={f.type || "text"} min={f.type === "number" ? 0 : undefined} maxLength={200} placeholder={f.hint} />}
  </label>;
}

function Languages({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [rows, setRows] = useState(() => {
    const list = value.split(", ").filter(Boolean).map((v) => /^(.*) \((.*)\)$/.exec(v)?.slice(1, 3) || [v, LEVELS[1]]);
    return list.length ? list : [["", LEVELS[0]]];
  });
  const update = (next: string[][]) => {
    setRows(next);
    onChange(next.filter(([name]) => name.trim()).map(([name, level]) => name.replace(/[(),]/g, "").trim() + " (" + level + ")").join(", "));
  };
  const edit = (i: number, at: number, v: string) => update(rows.map((r, j) => (j === i ? (at ? [r[0], v] : [v, r[1]]) : r)));
  return <div className="wide pt-langs">
    {rows.map(([name, level], i) => <div key={i}>
      <input aria-label={"Language " + (i + 1)} placeholder="Language" maxLength={40} value={name} onChange={(e) => edit(i, 0, e.target.value)} />
      <select aria-label={"Level for " + (name || "language " + (i + 1))} value={level} onChange={(e) => edit(i, 1, e.target.value)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
      <button aria-label={"Remove " + (name || "language " + (i + 1))} disabled={rows.length === 1} onClick={() => update(rows.filter((_, j) => j !== i))}><X size={17} /></button>
    </div>)}
    {rows.length < 8 && <button className="pt-link" onClick={() => setRows([...rows, ["", LEVELS[1]]])}><Plus size={16} /> Add a language</button>}
  </div>;
}

/* ---------- groups that aren't plain fields ---------- */

function Custom({ kind, ...props }: PortalProps & { kind: NonNullable<Group["custom"]> }) {
  const { data, identity, country, signOut } = props;
  const p = data.profile;
  if (kind === "resume") return <Resume {...props} />;
  if (kind === "avatar") return <Photo {...props} />;
  if (kind === "country") return <Locked label="Country of residence" value={COUNTRY[country] || country}>Set when you joined. <a href="/contact">Contact us</a> if you&apos;ve moved.</Locked>;
  if (kind === "always") return <p className="pt-note">Offers, contracts, payments and security messages are always sent.</p>;
  if (kind === "email") return <Locked label="Email" value={identity.email}><a href="/contact">Contact us</a> to move your account to another address.</Locked>;
  if (kind === "payout") return <p className="pt-note">You&apos;ll set up your payment method when you accept your first offer. Never send bank details in chat or by email.</p>;
  if (kind === "data") return <><p>Ask for a copy of your data or close your account at any time. See our <a href="/privacy">Privacy Policy</a>.</p>
    <div className="pt-actions"><a className="button secondary" href="/contact">Request my data or close account</a><button className="button secondary" onClick={signOut}>Sign out</button></div></>;

  const ready = STEPS.every((s) => s.done === verified || s.done(p));
  if (verified(p)) return <p className="pt-note good">Your identity and resume are verified.</p>;
  if (p.personaLink) return <><p>Our identity partner, Persona, will ask for a photo of your ID. Only share your ID through this link.</p><div className="pt-actions"><a className="button" href={p.personaLink} target="_blank" rel="noreferrer">Verify with Persona</a></div></>;
  return <p className="pt-note">{ready ? "Nothing to do right now. A screener is checking your profile and will add a secure link here." : "Finish the steps marked with a dot above. A screener will then add a secure link here."}</p>;
}

function Locked({ label, value, children }: { label: string; value: string; children: ReactNode }) {
  return <div className="pt-locked"><small>{label}</small><strong>{value}</strong><p>{children}</p></div>;
}

function Resume({ data, endpoint, act, saving }: PortalProps) {
  const r = data.profile.resume;
  const [error, setError] = useState("");
  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget, file = input.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") setError("Choose a PDF file.");
    else if (file.size > 5242880) setError("Choose a PDF smaller than 5 MB.");
    else { setError(""); await act("resume", file); }
    input.value = "";
  }
  return <div className="pt-upload">
    {r ? <a href={r.url || endpoint + "&file=resume"} target="_blank"><FileText size={18} /> {r.name || "Your resume"} <small>Added {r.date}</small></a> : <p>No resume yet. <small>Required</small></p>}
    <label className="button secondary">{r ? "Replace PDF" : "Upload PDF"}<input type="file" accept=".pdf,application/pdf" disabled={saving} onChange={pick} /></label>
    {error && <p className="pt-error" role="alert">{error}</p>}
  </div>;
}

/** Crops to a small square in the browser, so only a few kilobytes are ever stored. */
function Photo({ data, identity, save, saving }: PortalProps) {
  const p = data.profile;
  const [error, setError] = useState("");
  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget, file = input.files?.[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height), canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      canvas.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      const avatar = canvas.toDataURL("image/jpeg", 0.85);
      setError("");
      save((s) => ({ ...s, profile: editProfile(s.profile, { avatar }, identity.email) }), "Photo updated.");
    } catch { setError("That file couldn't be opened. Choose a JPG or PNG image."); }
    input.value = "";
  }
  return <div className="pt-photo">
    <Avatar profile={p} name={p.name || identity.name} />
    <div><label className="button secondary">{p.avatar ? "Change photo" : "Add photo"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={saving} onChange={pick} /></label>
      {p.avatar && <button className="pt-link" onClick={() => save((s) => ({ ...s, profile: editProfile(s.profile, { avatar: "" }, identity.email) }), "Photo removed.")}>Remove</button>}
      <p>JPG or PNG. We crop it to a square.</p>
      {error && <p className="pt-error" role="alert">{error}</p>}</div>
  </div>;
}
