import {
  SmoothScrollHero,
  type HeroScheduleEntry,
} from "@/components/ui/modern-hero";
import { CERTIFICATES } from "@/data/portfolioData";

export default function CertificatesPage() {
  const scheduleItems: HeroScheduleEntry[] = CERTIFICATES.map((cert) => ({
    id: cert.id,
    title: cert.title,
    date: cert.date,
    location: cert.category,
    subtitle: cert.award,
    description: cert.description,
    href: cert.credentialUrl,
    highlight: cert.highlight,
    image: cert.image,
  }));

  return (
    <div className="bg-[var(--bg-void)] text-[var(--text-primary)]">
      <SmoothScrollHero
        centerImage="/images/cert-cyber-ai.jpg"
        centerTitle="Certificates & Credentials"
        centerSubtitle="Scroll through national hackathons, cybersecurity milestones, and verified LinkedIn credentials."
        scheduleTitle="Achievements & Credentials"
        items={scheduleItems}
      />
    </div>
  );
}
