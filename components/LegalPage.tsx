import type { ReactNode } from "react";
import Nav from "./Nav";
import Footer from "./Footer";
import { LEGAL_UPDATED, type LegalSection } from "@/lib/legal";

/** Turns **bold** markers in the legal copy into markup. */
function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part);
}

export default function LegalPage({ title, intro, sections, other }: {
  title: string;
  intro: string;
  sections: LegalSection[];
  other: { label: string; href: string };
}) {
  return (
    <div className="corporate">
      <Nav />
      <main className="wrap legal">
        <header className="legal-head">
          <div className="eyebrow">Legal</div>
          <h1>{title}</h1>
          <p className="lead">{rich(intro)}</p>
          <p className="legal-date">Last updated {LEGAL_UPDATED}</p>
        </header>
        <div className="legal-body">
          <nav className="legal-toc" aria-label="On this page">
            <strong>On this page</strong>
            <ol>{sections.map((s) => <li key={s.id}><a href={"#" + s.id}>{s.title}</a></li>)}</ol>
          </nav>
          <div className="legal-text">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id}>
                <h2><span>{i + 1}.</span> {s.title}</h2>
                {s.body.map((b, j) => typeof b === "string"
                  ? <p key={j}>{rich(b)}</p>
                  : <ul key={j}>{b.map((li) => <li key={li}>{rich(li)}</li>)}</ul>)}
              </section>
            ))}
            <p className="legal-end">
              Questions? <a href="/contact">Get in touch</a>. See also our <a href={other.href}>{other.label}</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
