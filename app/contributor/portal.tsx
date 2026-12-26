"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, ChevronDown, Clock3, Download, FileText, LayoutDashboard, LogOut, MapPin, Menu, Search, ShieldCheck, UserRound, Wallet, X } from "lucide-react";
import Support from "@/components/Support";
import { LogoMark } from "@/components/Logo";
import { Qualifications } from "../intake";
import { money, quality, today, uid, type Row } from "../data";
import ProfilePage, { Avatar, COUNTRY, STEPS, verified, type Draft, type PortalProps, type Profile } from "./profile";
import "./portal.css";

type Props = PortalProps;

const PAGES = ["Home", "Opportunities", "Earnings", "Profile"];
const ICONS = { Home: LayoutDashboard, Opportunities: BriefcaseBusiness, Earnings: Wallet, Profile: UserRound };
const TABS = ["Contracts", "Offers", "Applications", "Assessments"];
const PLACE: Record<string, string> = { US: "US", CA: "Canada" }; // how project listings name each country
const go = (path: string) => { location.hash = encodeURI(path); };

const hourly = (n: number) => money(n).replace(/\.00$/, "");

/* ---------- small shared pieces ---------- */

function Pill({ tone = "", children }: { tone?: "" | "good" | "wait" | "bad"; children: ReactNode }) {
  return <span className={"pt-pill " + tone}>{children}</span>;
}
function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="pt-empty"><h3>{title}</h3><p>{children}</p>{action}</div>;
}
function Terms({ row }: { row: Row }) {
  const items: [string, ReactNode][] = [["Rate", row.rate ? hourly(row.rate) + " per hour" : "Set in your contract"], ["Hours", row.hours || "Flexible"], ["Contract", row.contract || "Hourly"], ["Start", row.start || "To be agreed"]];
  return <dl className="pt-terms">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
function Meta({ row }: { row: Row }) {
  return <p>{row.rate ? <strong>{hourly(row.rate)}/hr</strong> : null}{row.rate ? " · " : ""}{[row.type, row.contract].filter(Boolean).join(" · ")}{row.sample && <span className="pt-sample">Sample</span>}</p>;
}

/* ---------- shell ---------- */

export default function Portal(props: Props) {
  const { data, identity, demo, save, signOut } = props;
  const [route, setRoute] = useState<{ page: string; sub: string }>({ page: "Home", sub: "" });
  const last = useRef("");
  const [menu, setMenu] = useState(false); // phones only: the sidebar slides in
  const [draft, setDraft] = useState<Draft>({}); // unsaved profile edits survive moving between pages

  useEffect(() => {
    const read = () => {
      let hash = location.hash.slice(1);
      try { hash = decodeURIComponent(hash); } catch { /* keep the raw hash */ }
      const [name, sub = ""] = hash.split("/");
      const page = [...PAGES, "Contract"].includes(name) ? name : "Home";
      setRoute({ page, sub });
      setMenu(false);
      const key = page + (page === "Home" ? "" : sub);
      if (last.current && last.current !== key) window.scrollTo({ top: 0, behavior: "instant" });
      last.current = key;
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const { page, sub } = route;
  const samples = demo && [...data.applications, ...data.payments].some((r) => r.sample);
  const clearSamples = () => save((s) => ({ ...s, applications: s.applications.filter((r) => !r.sample), payments: s.payments.filter((r) => !r.sample), submissions: s.submissions.filter((r) => !String(r.projectId).startsWith("sample-")) }), "Sample records removed.");
  const name = data.profile.name || identity.name;

  return (
    <div className="pt">
      <header className="pt-mobilebar">
        <button aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={22} /></button>
        <a className="pt-logo" href="/" aria-label="Mauliv home"><LogoMark />Mauliv<span>.</span></a>
      </header>
      {menu && <div className="pt-scrim" onClick={() => setMenu(false)} />}
      <aside className={menu ? "pt-side open" : "pt-side"} onKeyDown={(e) => { if (e.key === "Escape") setMenu(false); }}>
        <a className="pt-logo" href="/" aria-label="Mauliv home"><LogoMark light />Mauliv<span>.</span></a>
        <button className="pt-close" aria-label="Close menu" onClick={() => setMenu(false)}><X size={20} /></button>
        <small>Contributor workspace</small>
        <nav aria-label="Workspace">
          {PAGES.map((p) => {
            const Icon = ICONS[p as keyof typeof ICONS];
            const on = page === p || (p === "Home" && page === "Contract");
            return <a key={p} href={"#" + p} aria-current={on ? "page" : undefined} onClick={() => setMenu(false)}><Icon size={18} />{p}{p === "Profile" && Object.keys(draft).length > 0 && <i>Unsaved</i>}</a>;
          })}
        </nav>
        <div className="pt-side-foot">
          <a href="/"><ArrowLeft size={17} /> Mauliv website</a>
          <div><Avatar profile={data.profile} name={name} /><p title={identity.email}><strong>{name}</strong><small>{identity.email}</small></p><button aria-label="Sign out" title="Sign out" onClick={signOut}><LogOut size={17} /></button></div>
        </div>
      </aside>
      <div className="pt-area">
      {demo && <div className="pt-preview"><div className="pt-wrap">
        <span>Preview mode. Changes are lost when you refresh.{samples && " Records marked “Sample” are examples."}</span>
        {samples && <button onClick={clearSamples}>Remove samples</button>}
      </div></div>}
      <main className="pt-wrap pt-main">
        {page === "Home" && <Home {...props} tab={TABS.includes(sub) ? sub : "Contracts"} />}
        {page === "Opportunities" && (sub ? <Role {...props} id={sub} /> : <Opportunities {...props} />)}
        {page === "Contract" && <Contract {...props} id={sub} />}
        {page === "Earnings" && <Earnings {...props} />}
        {page === "Profile" && <ProfilePage {...props} focus={sub} draft={draft} setDraft={setDraft} />}
      </main>
      </div>
      <Support />
    </div>
  );
}

/* ---------- home ---------- */

function Home(props: Props & { tab: string }) {
  const { data, tab, act } = props;
  const p = data.profile;
  const by = (...status: string[]) => data.applications.filter((a) => status.includes(a.status));
  const active = by("Accepted", "Assigned"), offers = by("Offered"), pending = by("Applied", "Approved");
  const past = by("Completed", "Declined", "Disqualified");
  const counts: Record<string, number> = { Contracts: active.length, Offers: offers.length, Applications: pending.length, Assessments: 0 };
  const browse = <a className="button" href="#Opportunities">Browse opportunities</a>;

  // on phones the tab bar scrolls sideways; keep the open tab in view
  useEffect(() => { document.getElementById("tab-" + tab)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [tab]);

  function onTabKey(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length];
    go("Home/" + next);
    document.getElementById("tab-" + next)?.focus();
  }

  return <>
    <h1>{p.name ? <>Welcome back, {p.name.split(" ")[0]}</> : "Welcome to Mauliv"}</h1>
    <ProfileStatus profile={p} />
    <div className="pt-tabs" role="tablist" aria-label="Your work" onKeyDown={onTabKey}>
      {TABS.map((t) => <button key={t} id={"tab-" + t} role="tab" aria-selected={tab === t} aria-controls="work-panel" tabIndex={tab === t ? 0 : -1} onClick={() => go("Home/" + t)}>
        {t}{counts[t] > 0 && <span>{counts[t]}</span>}
      </button>)}
    </div>
    <section id="work-panel" role="tabpanel" aria-labelledby={"tab-" + tab}>
      {tab === "Contracts" && <>
        {active.length ? <div className="pt-list">{active.map((a) => <a className="pt-row" key={a.id} href={"#Contract/" + a.id}>
          <span className="pt-icon"><BriefcaseBusiness size={20} /></span>
          <div className="pt-row-main"><h3>{a.title}</h3><Meta row={a} /></div>
          <Pill tone={a.status === "Assigned" ? "good" : "wait"}>{a.status === "Assigned" ? "Active" : "Starting soon"}</Pill>
          <ArrowRight size={18} />
        </a>)}</div> : <Empty title="No active contracts" action={browse}>When you accept an offer, the contract and its tasks appear here.</Empty>}
      </>}
      {tab === "Offers" && (offers.length ? offers.map((a) => <Offer key={a.id} row={a} {...props} />)
        : <Empty title="No offers right now">We&apos;ll list the rate, hours and start date here for you to accept or decline.</Empty>)}
      {tab === "Applications" && (pending.length ? <div className="pt-list">{pending.map((a) => <Application key={a.id} row={a} act={act} />)}</div>
        : <Empty title="No open applications" action={browse}>Apply for a role and follow each step here.</Empty>)}
      {tab === "Assessments" && <Qualifications data={data} act={act} />}
      {(tab === "Contracts" || tab === "Applications") && past.length > 0 && <details className="pt-past">
        <summary><ChevronDown size={17} /> Past work and applications ({past.length})</summary>
        <div className="pt-list">{past.map((a) => <div className="pt-row" key={a.id}>
          <div className="pt-row-main"><h3>{a.title}</h3><Meta row={a} /></div>
          {a.status === "Completed" && a.rating && <strong>{a.rating}/5</strong>}
          <Pill>{a.status === "Disqualified" ? "Not selected" : a.status}</Pill>
        </div>)}</div>
      </details>}
    </section>
  </>;
}

function ProfileStatus({ profile: p }: { profile: Profile }) {
  const done = STEPS.filter((s) => s.done(p)).length;
  const next = STEPS.find((s) => !s.done(p));
  const pct = Math.round((done / STEPS.length) * 100);

  if (!next) return <div className="pt-status good"><ShieldCheck size={20} /><p>Your profile is complete and verified. You can be assigned to projects.</p><a href="#Profile">View profile</a></div>;
  if (p.status === "Needs revision") return <div className="pt-status bad"><FileText size={20} /><p>Your profile needs a change. Check your details against your resume and ID, then save again.</p><a href="#Profile">Update profile</a></div>;
  if (next.done === verified) return <div className="pt-status wait"><Clock3 size={20} /><p>You&apos;ve added everything we need. {p.personaLink ? "Finish your identity check to get verified." : "We're reviewing it and will send your identity check next."}</p><a href="#Profile/account">{p.personaLink ? "Verify identity" : "View status"}</a></div>;

  return <section className="pt-setup" aria-labelledby="setup-title">
    <div>
      <h2 id="setup-title">Complete your profile to get verified</h2>
      <p>You can browse roles now. Paid work starts after verification.</p>
      <div className="pt-meter"><div role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><span style={{ width: pct + "%" }} /></div><small>{done} of {STEPS.length}</small></div>
      <a className="button" href={"#Profile/" + next.tab}>{done ? "Continue" : "Start"}</a>
    </div>
    <ul>{STEPS.map((s) => {
      const ok = s.done(p);
      return <li key={s.label}><a href={"#Profile/" + s.tab}><span className={ok ? "pt-check on" : "pt-check"}>{ok && <Check size={13} />}</span>{s.label}<small>{ok ? "Done" : "To do"}</small></a></li>;
    })}</ul>
  </section>;
}

function Offer({ row, save, saving }: Props & { row: Row }) {
  const [asking, ask] = useState("");
  const answer = (status: string) => save((s) => ({ ...s, applications: s.applications.map((a) => a.id === row.id ? { ...a, status, answered: today() } : a) }), status === "Accepted" ? "Offer accepted. Find it under Contracts." : "Offer declined.");
  return <article className="pt-card">
    <div className="pt-card-head"><div><h3>{row.title}</h3><p>{row.type} · Offered {row.date}{row.sample && <span className="pt-sample">Sample</span>}</p></div><Pill tone="wait">Awaiting your answer</Pill></div>
    <Terms row={row} />
    {asking ? <div className="pt-actions" role="group" aria-label="Confirm your answer">
      <p>{asking === "Accepted" ? <>Accept this offer on the terms above and under our <a href="/terms" target="_blank">Terms of Service</a>?</> : "Decline this offer? You can't undo this."}</p>
      <button className="button" disabled={saving} onClick={() => answer(asking)}>{asking === "Accepted" ? "Yes, accept offer" : "Yes, decline offer"}</button>
      <button className="button secondary" onClick={() => ask("")}>Go back</button>
    </div> : <div className="pt-actions">
      <button className="button" onClick={() => ask("Accepted")}>Accept offer</button>
      <button className="button secondary" onClick={() => ask("Declined")}>Decline</button>
    </div>}
  </article>;
}

function Application({ row, act }: { row: Row; act: Props["act"] }) {
  const steps = [["Applied", true], [row.interview ? "Interview requested" : "Request an interview", !!row.interview], ["Interview confirmed", !!row.confirmed], ["Decision", false]] as const;
  const [error, setError] = useState("");
  const done = steps.filter(([, ok]) => ok).length;
  function request(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const time = new Date(String(new FormData(e.currentTarget).get("time")));
    if (!(time.getTime() > Date.now())) return setError("Choose a time in the future.");
    setError("");
    act("interview", { id: row.id, time: time.toISOString() });
  }
  return <details className="pt-app">
    <summary className="pt-row">
      <span className="pt-icon"><FileText size={20} /></span>
      <div className="pt-row-main"><h3>{row.title}</h3><Meta row={row} /></div>
      <small>Applied {row.date}</small>
      <Pill tone="wait">{done} of 4 steps done</Pill>
      <ChevronDown size={18} />
    </summary>
    <div className="pt-app-body">
      <ol className="pt-steps">{steps.map(([label, ok], i) => <li key={label} className={ok ? "on" : i === done ? "now" : ""}><span>{ok ? <Check size={13} /> : i + 1}</span>{label}</li>)}</ol>
      {row.interview ? <p>Interview {row.confirmed ? "confirmed" : "requested"} for <strong>{new Date(row.interview).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</strong>.{!row.confirmed && " We'll confirm it soon."}</p>
        : <form onSubmit={request}>
          <label className="field"><span>Suggest an interview time <em>({Intl.DateTimeFormat().resolvedOptions().timeZone})</em></span><input type="datetime-local" name="time" required /></label>
          <button className="button">Request interview</button>
          {error && <p className="pt-error" role="alert">{error}</p>}
        </form>}
    </div>
  </details>;
}

/* ---------- opportunities ---------- */

const places = (p: Row): string[] => p.locations?.length ? p.locations : ["US", "Canada"];

function Opportunities({ data, country }: Props) {
  const none = { type: "", place: "", contract: "", hours: "" };
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState(none);
  const [order, setOrder] = useState("");
  const open = data.projects.filter((p) => p.status === "Open");
  const values = (key: string) => Array.from(new Set(open.map((p) => p[key]).filter(Boolean))) as string[];
  const filters: [keyof typeof none, string, string[]][] = [
    ["type", "All categories", values("type")],
    ["place", "All locations", ["US", "Canada", "Nigeria"]],
    ["contract", "Any contract type", values("contract")],
    ["hours", "Any hours", values("hours")],
  ];
  const shown = open.filter((p) => (!pick.type || p.type === pick.type) && (!pick.place || places(p).includes(pick.place)) && (!pick.contract || p.contract === pick.contract) && (!pick.hours || p.hours === pick.hours)
    && [p.title, p.type, p.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  if (order === "rate") shown.sort((a, b) => b.rate - a.rate);
  if (order === "title") shown.sort((a, b) => a.title.localeCompare(b.title));
  const filtered = query || Object.values(pick).some(Boolean);
  const clear = () => { setQuery(""); setPick(none); };

  return <>
    <h1>Opportunities</h1>
    <p className="pt-lead">Find work that fits your skills and your week.</p>
    <div className="pt-filters">
      <label className="pt-search"><Search size={18} /><input type="search" aria-label="Search opportunities" placeholder="Search by role or keyword" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      {filters.map(([key, all, options]) => <select key={key} aria-label={all} className={pick[key] ? "on" : ""} value={pick[key]} onChange={(e) => setPick({ ...pick, [key]: e.target.value })}>
        <option value="">{all}</option>{options.map((o) => <option key={o}>{o}</option>)}
      </select>)}
      <select aria-label="Sort by" value={order} onChange={(e) => setOrder(e.target.value)}><option value="">Sort by</option><option value="rate">Highest rate</option><option value="title">Title A–Z</option></select>
    </div>
    <div className="pt-count"><span role="status">{shown.length} sample {shown.length === 1 ? "role" : "roles"}</span>{filtered && <button onClick={clear}>Clear filters</button>}</div>
    {shown.length ? <div className="pt-list">{shown.map((p) => {
      const mine = data.applications.find((a) => a.projectId === p.id);
      return <a className="pt-row" key={p.id} href={"#Opportunities/" + p.id}>
        <span className="pt-icon"><BriefcaseBusiness size={20} /></span>
        <div className="pt-row-main"><h3>{p.title}</h3><p><strong>{hourly(p.rate)}/hr</strong> · {[p.type, p.contract, p.hours].filter(Boolean).join(" · ")}</p></div>
        <small><MapPin size={14} /> {places(p).join(", ")}</small>
        {mine ? <Pill tone="wait">{mine.status}</Pill> : !places(p).includes(PLACE[country]) ? <Pill>Not in your country</Pill> : null}
        <ArrowRight size={18} />
      </a>;
    })}</div> : <Empty title="No roles match" action={filtered ? <button className="button secondary" onClick={clear}>Clear filters</button> : undefined}>{filtered ? "Try removing a filter or using a different keyword." : "No roles are open right now."}</Empty>}
  </>;
}

function Role({ id, data, country, save, saving }: Props & { id: string }) {
  const p = data.projects.find((x) => x.id === id && x.status === "Open");
  const back = <a className="pt-back" href="#Opportunities">← All opportunities</a>;
  if (!p) return <>{back}<Empty title="This role is no longer open">Browse the other roles to find something similar.</Empty></>;
  const mine = data.applications.find((a) => a.projectId === p.id);
  const eligible = places(p).includes(PLACE[country]);
  const apply = () => save((s) => ({ ...s, applications: [{ id: uid(), projectId: p.id, title: p.title, type: p.type, rate: p.rate, contract: p.contract, hours: p.hours, status: "Applied", date: today() }, ...s.applications] }), "Application sent.");
  return <>{back}
    <h1>{p.title}</h1>
    <p className="pt-lead">{p.description}</p>
    <article className="pt-card">
      <Terms row={{ ...p, start: "After screening" }} />
      <p><MapPin size={16} /> Remote, open to contributors in <strong>{places(p).map((l) => l === "US" ? "the United States" : l).join(" and ")}</strong>.</p>
      <div className="pt-actions">
        {mine ? <><Pill tone="wait">{mine.status}</Pill><a href="#Home/Applications">Track your application</a></>
          : !eligible ? <p>This role isn&apos;t open to contributors in {COUNTRY[country] || "your country"}.</p>
          : !data.profile.name ? <><a className="button" href="#Profile/resume">Add your details to apply</a><p>We need your name and contact details first.</p></>
          : <button className="button" disabled={saving} onClick={apply}>Apply for this role</button>}
      </div>
    </article>
    <p className="pt-note">Sample listing for testing. Applying doesn&apos;t guarantee work.</p>
  </>;
}

/* ---------- contract and its tasks ---------- */

function Contract({ id, data, demo, save, saving }: Props & { id: string }) {
  const c = data.applications.find((a) => a.id === id && ["Accepted", "Assigned"].includes(a.status));
  const [choice, setChoice] = useState("");
  const [accuracy, setAccuracy] = useState("");
  const [reason, setReason] = useState("");
  const back = <a className="pt-back" href="#Home/Contracts">← Your contracts</a>;
  if (!c) return <>{back}<Empty title="Contract not found">It may have ended. Check your past work on the home page.</Empty></>;

  const history = data.submissions.filter((s) => s.projectId === c.projectId);
  const waiting = history[0] && history[0].status !== "Needs revision";
  const ready = c.status === "Assigned" && c.prompt && c.a && c.b;
  function submit(e: FormEvent) {
    e.preventDefault();
    if (save((s) => ({ ...s, submissions: [{ id: uid(), title: c!.title, projectId: c!.projectId, choice, accuracy, reason: reason.trim(), status: "Submitted", date: today() }, ...s.submissions] }), "Evaluation submitted for review.")) {
      setChoice(""); setAccuracy(""); setReason("");
    }
  }
  const radios = (name: string, options: string[], value: string, set: (v: string) => void) => <div className="pt-radios">{options.map((o) => <label key={o} className={value === o ? "on" : ""}><input type="radio" name={name} required checked={value === o} onChange={() => set(o)} />{o}</label>)}</div>;

  return <>{back}
    <div className="pt-title"><h1>{c.title}</h1><Pill tone={ready ? "good" : "wait"}>{ready ? "Active" : "Starting soon"}</Pill></div>
    <article className="pt-card"><Terms row={c} /></article>
    {!ready ? <Empty title="No tasks yet">Tasks and instructions appear here once your project lead assigns them.</Empty>
      : !demo && !verified(data.profile) ? <Empty title="Verify your profile to start" action={<a className="button" href="#Profile">Go to profile</a>}>Tasks open as soon as your verification is complete.</Empty>
      : waiting ? <Empty title="You're up to date">Your latest evaluation is with a reviewer. We&apos;ll show their feedback below.</Empty>
      : <form className="pt-card pt-task" onSubmit={submit}>
        <h2>Compare two responses</h2>
        <p className="pt-rubric"><strong>How to judge:</strong> {c.rubric}</p>
        <div className="pt-prompt"><small>Prompt</small><p>{c.prompt}</p></div>
        <div className="pt-pair">{(["a", "b"] as const).map((k) => <div key={k} className={choice === "Response " + k.toUpperCase() ? "on" : ""}><h3>Response {k.toUpperCase()}</h3><p>{c[k]}</p></div>)}</div>
        <fieldset><legend>Which response is better?</legend>{radios("choice", ["Response A", "Response B", "Tie"], choice, setChoice)}</fieldset>
        <fieldset><legend>How accurate is the better response?</legend>{radios("accuracy", ["Accurate", "Partially accurate", "Inaccurate"], accuracy, setAccuracy)}</fieldset>
        <label className="field"><span>Why? <em>At least 20 characters</em></span><textarea rows={4} required minLength={20} maxLength={4000} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Point to the specific claim or wording that decided it." /></label>
        <button className="button" disabled={saving || reason.trim().length < 20 || !choice || !accuracy}>Submit evaluation</button>
      </form>}
    {history.length > 0 && <><h2>Your submissions</h2><div className="pt-list">{history.map((s) => <div className="pt-row" key={s.id}>
      <div className="pt-row-main"><h3>{s.choice}, {String(s.accuracy).toLowerCase()}</h3><p>{s.feedback || s.reason}</p></div><small>{s.date}</small>
      <Pill tone={s.status === "Approved" ? "good" : s.status === "Needs revision" ? "bad" : "wait"}>{s.status === "Submitted" ? "In review" : s.status}</Pill>
    </div>)}</div></>}
  </>;
}

/* ---------- earnings ---------- */

function Earnings({ data }: Props) {
  const rows = data.payments.filter((p) => !p.status.startsWith("Sample"));
  const sum = (status: string) => money(rows.filter((p) => p.status === status).reduce((n, p) => n + p.amount, 0));
  function download() {
    const csv = [["Project", "Date", "Amount (USD)", "Status", "Note"], ...rows.map((p) => [p.project, p.date, p.amount, p.status, p.note])]
      .map((r) => r.map((v) => '"' + String(v ?? "").replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "Mauliv-earnings.csv"; a.click();
    URL.revokeObjectURL(url);
  }
  return <>
    <div className="pt-title"><h1>Earnings</h1>{rows.length > 0 && <button className="button secondary" onClick={download}><Download size={16} /> Download CSV</button>}</div>
    <dl className="pt-figures">
      <div><dt>Paid</dt><dd>{sum("Paid")}</dd></div>
      <div><dt>Pending</dt><dd>{sum("Pending")}</dd></div>
      <div><dt>Quality rating</dt><dd>{quality(data.applications) === "-/5" ? "Not rated yet" : quality(data.applications)}</dd></div>
    </dl>
    {rows.length ? <div className="pt-list">{rows.map((p) => <div className="pt-row" key={p.id}>
      <span className="pt-icon"><Wallet size={20} /></span>
      <div className="pt-row-main"><h3>{p.project}</h3><p>{p.note}{p.sample && <span className="pt-sample">Sample</span>}</p></div>
      <small>{p.date}</small><strong className="pt-amount">{money(p.amount)}</strong><Pill tone={p.status === "Paid" ? "good" : "wait"}>{p.status}</Pill>
    </div>)}</div> : <Empty title="No earnings yet">Payments show here once your project work is approved.</Empty>}
  </>;
}
