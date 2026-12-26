import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata = {title:"Security | Mauliv"};

export default function Security(){
  return (
    <div className="corporate">
      <Nav />
      <main className="wrap company-page">
        <section className="company-title">
          <div className="eyebrow">Trust</div>
          <h1>Security</h1>
          <p className="lead">Keep personal information and project materials private at every step.</p>
        </section>
        <section>
          <h2>Protect your identity</h2>
          <p>Use sample information while exploring this preview. Never put an ID, password or bank details in a resume or chat. If you receive an unexpected identity check request, verify it with your screener before opening the link.</p>
        </section>
        <section>
          <h2>Handle project data with care</h2>
          <p>Keep examples, instructions and client files in the approved project workspace. Avoid copying them into personal storage, public AI tools or messaging apps.</p>
        </section>
        <section>
          <h2>Report a concern</h2>
          <p>If you see a file you should not have access to, close it and tell your project lead through an established project channel. Include the time and task reference. Leave the file and its contents out of your message.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
