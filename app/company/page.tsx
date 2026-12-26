import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata = { title: "About us | Mauliv" };

// Replace the illustrative profiles with approved team details before launch.
const team = [
  ["Alex Morgan","Founder","Sets the direction for Mauliv and works with early clients."],
  ["Jordan Lee","Engineering","Builds the tools contributors use to evaluate AI responses."],
  ["Sam Rivera","Product design","Makes applications and project instructions easier to follow."],
  ["Taylor Brooks","Contributor operations","Helps contributors get started and find relevant projects."],
  ["Casey Kim","Quality assurance","Reviews evaluations and helps resolve disagreements between reviewers."],
  ["Avery Ellis","Research","Designs tests for factual accuracy and reasoning."],
  ["Robin Patel","Partnerships","Works with clients to define pilot projects and review results."]
];

export default function Company() {
  return (
    <div className="corporate">
      <Nav />
      <main className="company-page wrap">
        <section id="mission">
          <div className="eyebrow">Our mission</div>
          <h1>Better AI begins with better human intelligence.</h1>
          <p className="lead">Our mission is to bring human judgment into the way AI is trained and tested. We want people who know a subject, speak a language or notice a subtle detail to have a say in what a good answer looks like.</p>
        </section>
        <section id="about">
          <h2>About Mauliv</h2>
          <div>
            <p>Mauliv is an emerging AI data services company. We help teams evaluate model responses, annotate images and video, and review complex reasoning. Contributors compare outputs and explain where a model gets something wrong.</p>
            <a href="/opportunities">Browse opportunities →</a>
          </div>
        </section>
        <div className="team-section">
          <h2>Meet the team</h2>
          <p>Sample profiles for preview. Names and roles are illustrative.</p>
          <div className="team-grid">
            {team.map(([name,role,bio],i)=>(
              <article key={name}>
                <div className={"portrait pose-"+i} aria-hidden="true"><span/><i/></div>
                <h3>{name}</h3>
                <strong>{role}</strong>
                <p>{bio}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
