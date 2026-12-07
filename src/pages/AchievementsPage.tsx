import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import { ArrowRight, Briefcase, GraduationCap } from "lucide-react";
import ScrollMorphHero, {
  type MorphCertificateItem,
} from "@/components/ui/scroll-morph-hero";
import Timeline, { type JourneyItem } from "@/components/ui/timeline";
import PolaroidLineCarousel, {
  type Slide,
} from "@/components/ui/polaroid-line-carousel";
import { CERTIFICATES, EDUCATION, EXPERIENCE } from "@/data/portfolioData";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import "@/pages/Pages.css";

const TOP_ACHIEVEMENT_MILESTONES: JourneyItem[] = [
  {
    id: "ach-2022-sih",
    year: "2022",
    month: "August",
    content:
      "2× SIH National Finalist (Software) — Built a high-throughput Bulk Mail Service Engine for enterprise dispatch",
  },
  {
    id: "ach-2023-sih",
    year: "2023",
    month: "December",
    content:
      "2× SIH National Finalist (Hardware) — Predictive Maintenance ML System for real-time conveyor belt monitoring",
  },
  {
    id: "ach-2025-winner",
    year: "2025",
    month: "April",
    content:
      "2025 Winner — Best Prototype Award at Thoothukudi Cyber Hackathon (AI-driven Cop Chatbot for law enforcement)",
  },
];

const BOTTOM_ACHIEVEMENT_MILESTONES: JourneyItem[] = [
  {
    id: "ach-2024-tnskills",
    year: "2024",
    month: "February",
    content:
      "2024 Qualifier — TN-Skills Cyber Security Competition: Cleared Level-2 District offensive & defensive assessment",
  },
  {
    id: "ach-2025-cognizant",
    year: "2025",
    month: "January",
    content:
      "Cognizant Data & ETL Track — Engineered hybrid Informatica PowerCenter, IICS, SQL, Python & Linux pipelines",
  },
];

export default function AchievementsPage() {
  useScrollReveal([]);

  const polaroidSlides: Slide[] = useMemo(
    () => [
      {
        image: CERTIFICATES[0].image,
        badge: `${CERTIFICATES[0].highlight} • ${CERTIFICATES[0].date}`,
        title: `${CERTIFICATES[0].title} — ${CERTIFICATES[0].award}`,
        caption: CERTIFICATES[0].description,
        href: CERTIFICATES[0].credentialUrl,
        actionLabel: "Verified Credentials",
      },
      {
        image: CERTIFICATES[1].image,
        badge: `${CERTIFICATES[1].highlight} • ${CERTIFICATES[1].date}`,
        title: `${CERTIFICATES[1].title} — ${CERTIFICATES[1].award}`,
        caption: CERTIFICATES[1].description,
        href: CERTIFICATES[1].credentialUrl,
        actionLabel: "Verified Credentials",
      },
      {
        image: CERTIFICATES[2].image,
        badge: `${CERTIFICATES[2].highlight} • ${CERTIFICATES[2].date}`,
        title: `${CERTIFICATES[2].title} — ${CERTIFICATES[2].award}`,
        caption: CERTIFICATES[2].description,
        href: CERTIFICATES[2].credentialUrl,
        actionLabel: "Verified Credentials",
      },
      {
        image: CERTIFICATES[3].image,
        badge: `${CERTIFICATES[3].highlight} • ${CERTIFICATES[3].date}`,
        title: `${CERTIFICATES[3].title} — ${CERTIFICATES[3].award}`,
        caption: CERTIFICATES[3].description,
        href: CERTIFICATES[3].credentialUrl,
        actionLabel: "Verified Credentials",
      },
      {
        image: "/images/project-tas.jpg",
        badge: `Enterprise ETL Track • ${EXPERIENCE[0].period}`,
        title: `${EXPERIENCE[0].company} — ${EXPERIENCE[0].role}`,
        caption: `${EXPERIENCE[0].duration} — ${EXPERIENCE[0].summary}`,
        internalTo: "/about",
        actionLabel: "Explore Story",
      },
      {
        image: "/images/gauthaman-portrait.jpg",
        badge: `Industry 4.0 Track • ${EDUCATION[0].period}`,
        title: `${EDUCATION[0].shortCode} — ${EDUCATION[0].institution}`,
        caption: `${EDUCATION[0].degree} — ${EDUCATION[0].summary}`,
        internalTo: "/about",
        actionLabel: "Explore Story",
      },
    ],
    []
  );

  const morphItems: MorphCertificateItem[] = useMemo(
    () =>
      polaroidSlides.map((slide, idx) => ({
        id: `ach-morph-${idx}`,
        title: slide.title ?? "",
        award: slide.badge ?? "",
        date: slide.badge?.split("•")[1]?.trim() ?? "",
        highlight: slide.badge?.split("•")[0]?.trim() ?? "",
        image: slide.image ?? "/images/cert-cyber-ai.jpg",
        credentialUrl: slide.href,
      })),
    [polaroidSlides]
  );

  return (
    <ReactLenis root options={{ lerp: 0.09, duration: 1.2 }}>
      <div className="bg-[var(--bg-void)] text-[var(--text-primary)]">
        {/* 1. Scroll Morph Hero Animation */}
        <ScrollMorphHero
          items={morphItems}
          eyebrow="Honors, Wins & Recognition"
          title="Achievements."
          subtitle="Scatter to orbit, hover to flip — interactive proof of national hackathons, cybersecurity competitions & engineering awards."
          ctaLabel="View Certificates Gallery"
          ctaTo="/certificates"
        />

        {/* 2. Lenis-Smoothed Horizontal GSAP Timeline (Honors Highlights) */}
        <Timeline
          title="Honors Timeline"
          periodLabel="2022 — 2025"
          backgroundColor="#fbe4d2"
          textColor="#0b0b0e"
          mutedTextColor="#221c18"
          activeColor="#d95d39"
          imageUrl="/images/cert-cyber-ai.jpg"
          imageAlt="Achievements highlight visual"
          topItems={TOP_ACHIEVEMENT_MILESTONES}
          bottomItems={BOTTOM_ACHIEVEMENT_MILESTONES}
          duration={1.2}
        />

        {/* 3. Swinging Polaroid Line Carousel for Honors & Credentials */}
        <section aria-label="Honors & Credentials">
          <div className="container pt-8 pb-2">
            <span className="eyebrow">Verified Milestones</span>
            <h2 className="section-title">Honors &amp; Credentials.</h2>
          </div>

          <PolaroidLineCarousel
            slides={polaroidSlides}
            height="94svh"
            cardWidth={430}
            sag={36}
            swing={1}
            autoplay={4500}
            string="#524139"
            background="#fbe4d2"
            ink="#0b0b0e"
          />
        </section>

        {/* 4. Bottom Navigation CTA */}
        <section className="section-pad container">
          <div className="glass-card cta-banner reveal-on-scroll">
            <div>
              <span className="eyebrow">
                <Briefcase size={13} /> <GraduationCap size={13} /> Continue Exploring
              </span>
              <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
                Full Certificate Gallery &amp; Skills.
              </h2>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                Explore the interactive 3D glass skills gallery or browse the scroll-parallax Certificates archive.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/skills" className="btn-ghost">
                Skills Page
              </Link>
              <Link to="/certificates" className="btn-primary">
                Certificates Gallery <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </ReactLenis>
  );
}
