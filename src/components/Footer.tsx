import { WordmarkFooter } from "@/components/ui/wordmark-footer";
import { PROFILE } from "@/data/portfolioData";

export default function Footer() {
  return (
    <WordmarkFooter
      name={PROFILE.name}
      legalName={PROFILE.name}
      year={2026}
      description="Full-Stack Developer & Data Engineer crafting scalable Python, Django, Flask, React, and Informatica ETL experiences."
      status={PROFILE.availability}
      columns={[
        {
          title: "Navigation",
          links: [
            { label: "Home", href: "/" },
            { label: "About Me", href: "/about" },
            { label: "Skills", href: "/skills" },
            { label: "Achievements", href: "/achievements" },
            { label: "Certificates", href: "/certificates" },
            { label: "Projects", href: "/projects" },
            { label: "Contact", href: "/contact" },
          ],
        },
        {
          title: "Featured Work",
          links: [
            { label: "TAS — Organic Heritage", href: "/projects#project-tas" },
            { label: "Holy Motors", href: "/projects#project-holy-motors" },
            { label: "Cop Chatbot AI", href: "/projects#project-cop-chatbot-ai" },
          ],
        },
        {
          title: "Credentials",
          links: [
            { label: "Thoothukudi Cyber 2025", href: "/certificates" },
            { label: "TN-Skills Cyber Security", href: "/certificates" },
            { label: "SIH Finalist (2022–2023)", href: "/certificates" },
          ],
        },
      ]}
      credit={{
        label: "Original Portfolio ↗",
        href: PROFILE.legacyUrl,
      }}
    />
  );
}
