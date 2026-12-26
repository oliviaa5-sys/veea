import LegalPage from "@/components/LegalPage";
import { PRIVACY } from "@/lib/legal";

export const metadata = { title: "Privacy Policy | Mauliv" };

export default function Privacy() {
  return <LegalPage
    title="Privacy Policy"
    intro="This policy explains what personal information Mauliv collects, why we need it, who sees it and the choices you have. It covers this website and the contributor workspace."
    sections={PRIVACY}
    other={{ label: "Terms of Service", href: "/terms" }}
  />;
}
