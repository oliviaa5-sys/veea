import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import HeroVisual from "@/components/HeroVisual";
import Contact from "@/components/Contact";
import ModeLink from "@/components/ModeLink";
import Year from "@/components/Year";
import { LogoMark } from "@/components/Logo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

type Service = { title: string; body: string; tags: string[]; icon: ReactNode };

const services: Service[] = [
  {
    title: "LLM evaluation & feedback",
    body: "Evaluate model responses against defined criteria for accuracy, instruction following, reasoning and usefulness.",
    tags: ["Preference ranking", "RLHF data", "Rubric evaluation"],
    icon: (<><rect x="3" y="3" width="18" height="14" rx="3" /><path d="M8 17v4l5-4M7 8h10M7 12h7" /></>),
  },
  {
    title: "Multimodal annotation",
    body: "Support image, video, text and audio datasets with task-specific labeling, classification and structured assessments.",
    tags: ["Image", "Video", "Audio", "Text"],
    icon: (<><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="m3 17 5-5 4 4 4-6 5 7" /></>),
  },
  {
    title: "Expert & scientific reasoning",
    body: "Scope specialized evaluation and original problem creation in biology, chemistry and other disciplines with appropriately qualified contributors.",
    tags: ["STEM", "Domain evaluation", "Expert sourcing"],
    icon: (<><path d="M9 3h6M10 3v6L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V3M7 15h10" /><circle cx="10" cy="18" r=".7" /></>),
  },
  {
    title: "Factuality & verification",
    body: "Identify verifiable claims, assess supporting evidence and document factual errors using project-defined research standards.",
    tags: ["Claim verification", "Source assessment"],
    icon: (<><circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 6 6M7.5 10l1.8 1.8 3.4-3.4" /></>),
  },
  {
    title: "Speech & audio evaluation",
    body: "Assess speech outputs for naturalness, clarity, pronunciation, tone and adherence to requested speaking styles.",
    tags: ["TTS evaluation", "Speech quality"],
    icon: <path d="M3 12h2l2-5 3 10 3-14 3 16 3-7h2" />,
  },
  {
    title: "Quality assurance & auditing",
    body: "Develop review criteria and audit annotated outputs for consistency, guideline adherence and agreed acceptance standards.",
    tags: ["Independent review", "Rubric development"],
    icon: <path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6" />,
  },
];

const steps = [
  { title: "Define the task", body: "Align on your use case, data format, evaluation rubric, security requirements and deliverables." },
  { title: "Calibrate human judgment", body: "Identify suitable contributors, run qualification exercises and align reviewers with representative examples." },
  { title: "Review and refine", body: "Use quality sampling, independent review and an escalation process to identify inconsistencies and improve alignment." },
  { title: "Deliver and iterate", body: "Return structured outputs with agreed quality measures and discuss improvements before expanding the engagement." },
];

// Structured data so search engines understand who VEEA is and what it offers.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon.svg`,
      description: SITE_DESCRIPTION,
      slogan: "Human intelligence for better AI.",
      makesOffer: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.body },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
};

const ribbon = ["Human judgment", "Multimodal data", "Expert reasoning", "Quality assurance"];

const talentAims = [
  "Clear guidelines and project expectations",
  "Transparent compensation terms",
  "Constructive quality feedback",
  "Respect for contributors and their expertise",
];

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="dot"></span> {children}
    </div>
  );
}

const Arrow = () => <span aria-hidden="true">↗</span>;

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <section className="hero" id="home">
          <div className="wrap hero-inner">
            <div>
              <Eyebrow>Human-powered AI data services</Eyebrow>
              <h1>Better AI begins with <span>better human intelligence.</span></h1>
              <p>VEEA brings human judgment, domain knowledge and structured quality review to the data that shapes intelligent systems.</p>
              <div className="actions">
                <ModeLink className="btn btn-light" mode="client">Discuss a project <Arrow /></ModeLink>
                <a className="btn btn-outline" href="#services">Explore our solutions</a>
              </div>
            </div>
            <HeroVisual />
          </div>
        </section>

        <div className="ribbon">
          <div className="wrap ribbon-inner">
            <span className="ribbon-label">Built around</span>
            {ribbon.map((item) => (
              <span className="ribbon-item" key={item}><span className="dot"></span>{item}</span>
            ))}
          </div>
        </div>

        <section className="section" id="services">
          <div className="wrap">
            <div className="section-head">
              <div>
                <Eyebrow>Our solutions</Eyebrow>
                <h2>Human data, designed for your model.</h2>
              </div>
              <p>From training examples to targeted evaluations, we design human-in-the-loop engagements around your model&apos;s specific needs.</p>
            </div>
            <div className="cards">
              {services.map((s) => (
                <article className="service" key={s.title}>
                  <div className="service-icon"><svg viewBox="0 0 24 24">{s.icon}</svg></div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <div className="tags">
                    {s.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section approach" id="approach">
          <div className="wrap approach-grid">
            <div className="approach-intro">
              <Eyebrow>The VEEA approach</Eyebrow>
              <h2>Quality is a process, not a promise.</h2>
              <p>Our proposed delivery framework is built around clear requirements, contributor qualification, measurable acceptance criteria and transparent feedback.</p>
            </div>
            <div className="steps">
              {steps.map((step, i) => (
                <article className="step" key={step.title}>
                  <div className="step-no">{String(i + 1).padStart(2, "0")} /</div>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pilot">
          <div className="wrap pilot-inner">
            <div>
              <Eyebrow>Start with a pilot</Eyebrow>
              <h2>Prove the quality before you scale.</h2>
              <p>Begin with a defined evaluation or annotation project. Agree on scope, acceptance criteria and delivery milestones before committing to a larger engagement.</p>
            </div>
            <ModeLink className="btn btn-light" mode="client">Plan a pilot <Arrow /></ModeLink>
          </div>
        </section>

        <section className="section" id="talent">
          <div className="wrap talent">
            <div>
              <Eyebrow>For contributors</Eyebrow>
              <h2>Human expertise has a place in the future of AI.</h2>
              <p>We&apos;re building a network of thoughtful evaluators, annotators and subject-matter specialists. Register your interest in future project opportunities as VEEA develops.</p>
              <ModeLink className="btn btn-dark" mode="talent">Express interest <Arrow /></ModeLink>
            </div>
            <div className="talent-panel">
              <h3>What we aim to build</h3>
              {talentAims.map((aim) => (
                <div className="talent-row" key={aim}><span className="tick">✓</span> {aim}</div>
              ))}
              <p style={{ fontSize: ".78rem", margin: "16px 0 0" }}>Interest does not guarantee a project or employment.</p>
            </div>
          </div>
        </section>

        <Contact />
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <a className="logo" href="#home" aria-label="VEEA home">
                <LogoMark light />
                VEEA<span style={{ color: "#b9a9ff" }}>.</span>
              </a>
              <p>Human intelligence for better AI.</p>
            </div>
            <div className="footer-links">
              <a href="#services">Solutions</a>
              <a href="#approach">Our approach</a>
              <a href="#talent">Talent network</a>
              <ModeLink mode="client">Contact</ModeLink>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© <Year /> VEEA. All rights reserved.</span>
            <span>AI data services · Human-in-the-loop evaluation</span>
          </div>
        </div>
      </footer>
    </>
  );
}
