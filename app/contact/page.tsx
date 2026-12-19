import Nav from "@/components/Nav"
import RequestForm from "./request-form"
export const metadata={title:"Get in touch | VEEA"}
export default function Contact(){
 return <div className="corporate"><Nav/>
  <main className="reach"><div className="wrap contact-grid">
   <div className="contact-intro">
    <div className="eyebrow"><span className="dot"/>Get in touch</div>
    <h1>Let&apos;s build better AI, together.</h1>
    <p>Tell us what you&apos;re working on, what kind of human data you need, and what success looks like for your team.</p>
    <p className="note">VEEA is an emerging AI data services company. Engagements are subject to agreed scope, contributor availability and project requirements.</p>
    <a className="back-solutions" href="/#services">Explore our solutions</a>
   </div>
   <RequestForm/>
  </div></main>
 </div>
}
