import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
export const metadata = {title:"Blogs | Mauliv"};

export default function Blogs(){
  return (
    <div className="corporate">
      <Nav />
      <main className="wrap company-page">
        <section className="company-title">
          <div className="eyebrow">Notes from the team</div>
          <h1>Blogs</h1>
          <p className="lead">Short, practical notes on judging what a good AI answer looks like.</p>
        </section>
        <section>
          <h2>From the team</h2>
          <article>
            <div className="eyebrow">Model evaluation</div>
            <h3>When a correct answer still misses the brief</h3>
            <p>Imagine asking an AI assistant to summarize a report in plain language for a first-time reader. The summary gets every number right, but leaves the technical terms unexplained. How should a reviewer rate it?</p>
            <p>Separate accuracy from instruction following. Give credit for the correct figures, then quote a term that needs explaining and suggest a clearer alternative. That gives the model team a specific change to test in the next round.</p>
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}
