import LegalPage from "@/components/LegalPage";
import { TERMS } from "@/lib/legal";

export const metadata = { title: "Terms of Service | Mauliv" };

export default function Terms() {
  return <LegalPage
    title="Terms of Service"
    intro="These terms are the agreement between you and Mauliv when you use this website, the contributor workspace or our project services. Please read them before you apply for or accept work."
    sections={TERMS}
    other={{ label: "Privacy Policy", href: "/privacy" }}
  />;
}
