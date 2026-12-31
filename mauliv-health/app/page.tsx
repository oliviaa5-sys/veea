import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import { COMPANY_URL } from "@/lib/site";
import Footer from "@/components/Footer";
// import Announce from "@/components/Announce"; // announcement bar, off for now. To bring it back, uncomment this and <Announce /> below
import HeroBackground from "@/components/HeroBackground";
import HeroGlobe from "@/components/HeroGlobe";

type Focus = { title: string; body: string; tags: string[]; icon: ReactNode };

const focus: Focus[] = [
  {
    title: "Clinical patterns",
    body: "How symptoms, test results and diagnoses vary across care settings. One clinic can test on site; another sends samples to a regional lab.",
    tags: ["Diagnosis variation", "Test access"],
    icon: <path d="M3 12h4l2-6 4 13 3-9 2 4h3" />,
  },
  {
    title: "Research technology",
    body: "Tools to help research teams compare records across clinics and regions, and trace each observation back to its source.",
    tags: ["Record linkage", "Data provenance"],
    icon: (<><rect x="3" y="4" width="14" height="16" rx="2" /><path d="M7 20h14V8M7 9h6M7 13h6" /></>),
  },
  {
    title: "Medical AI evaluation",
    body: "Ways to assess how clinical AI performs across patient populations, so an average score can't hide errors that grow at a new site.",
    tags: ["Site-level error", "Clinician review"],
    icon: <path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6" />,
  },
];

const questions = [
  {
    q: "How does location change the picture?",
    a: "When people report the same symptom, how often do clinicians arrive at different diagnoses across regions? We want to compare visits with confirmed outcomes and look at what else differs between clinics.",
  },
  {
    q: "Whose experience is missing?",
    a: "Some visits end without a follow-up or a recorded test result. We want to understand which patients are missing from the final analysis and how that changes what researchers can conclude.",
  },
  {
    q: "How well do clinical tools travel?",
    a: "If a tool was developed in one health system, how well does it perform in another? We want to examine errors by site and patient group before considering use in care.",
  },
];

export default function Home() {
  return (
    <div className="health" id="home">
      <a className="skip" href="#main">Skip to content</a>

      {/* <Announce /> */}

      <Nav />

      <main id="main">
        <section className="hero">
          <HeroBackground />
          <HeroGlobe />
          <div className="wrap hero-inner">
            <div>
              <div className="eyebrow">Healthcare intelligence</div>
              <h1>Global health.<br /><em>Local context.</em></h1>
              <p>Mauliv is a healthcare intelligence and medical research technology company building tools to study how disease patterns vary across communities.</p>
              <div className="actions">
                <a className="btn btn-light" href="#research">Explore our research</a>
                <a className="btn btn-ghost" href={COMPANY_URL}>About Mauliv</a>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="focus">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="eyebrow">Our focus</div>
                <h2>What we&rsquo;re exploring</h2>
              </div>
              <p className="lead">Three areas where we think local context changes what a medical record can tell you.</p>
            </div>
            <div className="cards">
              {focus.map((f) => (
                <article className="card" key={f.title}>
                  <div className="card-icon"><svg viewBox="0 0 24 24">{f.icon}</svg></div>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                  <div className="tags">{f.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section research" id="research">
          <div className="wrap research-grid">
            <div className="research-intro">
              <div className="eyebrow">Research</div>
              <h2>Questions guiding our work</h2>
              <p>We&rsquo;re shaping our first research agenda around primary care in African communities. These are open questions. We have no study results to share yet.</p>
            </div>
            <div>
              {questions.map((item, i) => (
                <details key={item.q} open={i === 0}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="wrap about-grid">
            <div>
              <div className="eyebrow">About Mauliv</div>
              <h2>Starting with <em>local knowledge.</em></h2>
            </div>
            <div className="about-body">
              <p className="lead">Our goal is to help clinicians and researchers ask better questions about the people they serve. We&rsquo;re starting with a simple idea: a medical record makes more sense when you know where and how care happened.</p>
              <p className="lead">We&rsquo;re interested in hearing from primary care teams, hospitals and research groups about the questions their existing data can&rsquo;t answer.</p>
              <a className="btn btn-dark" href="mailto:hello@mauliv.com">Discuss a collaboration</a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
