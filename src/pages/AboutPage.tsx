import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, GraduationCap } from "lucide-react";
import HelixRibbonHero, { type HelixProject } from "@/components/ui/helix-ribbon-hero";
import Timeline, { type JourneyItem } from "@/components/ui/timeline";
import {
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  SKILL_GROUPS,
} from "@/data/portfolioData";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import "@/pages/Pages.css";

const achImg = (fileName: string) =>
  encodeURI(`/achivements/${fileName}`).replace(/\(/g, "%28").replace(/\)/g, "%29");

const ACHIEVEMENT_PHOTOS = {
  portraitStage: achImg("WhatsApp Image 2026-12-07 at 8.48.46 AM.jpeg"),
  stageSoloPair: achImg("WhatsApp Image 2026-12-07 at 8.48.45 AM.jpeg"),
  award1: achImg("WhatsApp Image 2026-12-07 at 8.48.47 AM.jpeg"),
  award2: achImg("WhatsApp Image 2026-12-07 at 8.48.48 AM.jpeg"),
  award3: achImg("WhatsApp Image 2026-12-07 at 8.48.49 AM.jpeg"),
  award4: achImg("WhatsApp Image 2026-12-07 at 8.48.50 AM.jpeg"),
  award5: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM.jpeg"),
  award6: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM (1).jpeg"),
  award7: achImg("WhatsApp Image 2026-12-07 at 8.49.07 AM.jpeg"),
};

const ABOUT_HELIX_ITEMS: HelixProject[] = [
  {
    src: ACHIEVEMENT_PHOTOS.award1,
    title: "Guest Jury & Award Presentation",
    meta: "Innovation Stage",
    position: "center 42%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.stageSoloPair,
    title: "On-Stage Recognition & Mentorship",
    meta: "Campus Honors",
    position: "center 48%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award2,
    title: "Honoring Technical Finalists",
    meta: "Prototype Jury",
    position: "center 48%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award3,
    title: "Evaluating Live Student Builds",
    meta: "Tech Expo",
    position: "center 44%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award4,
    title: "Celebrating Winning Teams",
    meta: "Grand Finale",
    position: "center 45%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award5,
    title: "Presenting Hackathon Trophies",
    meta: "Felicitation",
    position: "center 45%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.portraitStage,
    title: "Speaker & Technical Panelist",
    meta: "Keynote Stage",
    position: "68% 42%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award6,
    title: "Inspiring Emerging Engineers",
    meta: "Award Night",
    position: "center 46%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award7,
    title: "Judging Systems & Architecture",
    meta: "Demo Day",
    position: "center 46%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award1,
    title: "Full-Stack & Data Leadership",
    meta: "Engineering",
    position: "center 42%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.award4,
    title: "Building & Mentoring Talent",
    meta: "Community",
    position: "center 45%",
  },
  {
    src: ACHIEVEMENT_PHOTOS.stageSoloPair,
    title: "From Learner to Event Judge",
    meta: "2021 — 2025",
    position: "center 48%",
  },
];

const TOP_JOURNEY_ITEMS: JourneyItem[] = [
  {
    id: "2021-aug",
    year: "2021",
    month: "August",
    content:
      "B.Tech CSBS at Panimalar Engineering College — blending core Computer Science with Industry 4.0 business systems",
  },
  {
    id: "2022-aug",
    year: "2022",
    month: "August",
    content:
      "SIH 2022 Finalist — Engineered high-throughput Bulk Mail Service Application using Python & Django",
  },
  {
    id: "2023-dec",
    year: "2023",
    month: "December",
    content:
      "Smart India Hackathon Hardware Finalist — Real-time Conveyor Belt Predictive Maintenance ML System",
  },
  {
    id: "2025-apr",
    year: "2025",
    month: "April",
    content:
      "Best Prototype Award Winner at Thoothukudi Cyber Hackathon for Cop Chatbot AI law-enforcement assistant",
  },
];

const BOTTOM_JOURNEY_ITEMS: JourneyItem[] = [
  {
    id: "2024-feb",
    year: "2024",
    month: "February",
    content:
      "TN-Skills Cyber Security Level-2 District Qualifier demonstrating defensive & offensive engineering skills",
  },
  {
    id: "2024-jul",
    year: "2024",
    month: "July",
    content:
      "Full-Stack Platforms — Shipped TAS Organic Heritage (Django/SQLite) & Holy Motors interactive experience",
  },
  {
    id: "2025-jan",
    year: "2025",
    month: "January",
    content:
      "Cognizant Data & ETL Engineering Intern — SQL, Python, Linux, Informatica PowerCenter & IICS pipelines",
  },
];

export default function AboutPage() {
  useScrollReveal([]);

  return (
    <div className="bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* 1. Helix Ribbon Hero Animation for About Me */}
      <HelixRibbonHero
        greeting={PROFILE.greeting}
        name={PROFILE.name}
        portrait={ACHIEVEMENT_PHOTOS.portraitStage}
        portraitAlt="Gauthaman achievement stage portrait"
        portraitPosition="70% 42%"
        projects={ABOUT_HELIX_ITEMS}
        count="( About Me • 2021–2025 )"
        bio="Spiraling through hackathon wins, jury appearances, and full-stack & data milestones."
        scrollHint=""
        background="#fbe4d2"
        foreground="#0b0b0e"
        showNav={false}
        screens={4}
      />

      {/* 2. Pinned Horizontal GSAP ScrollTrigger + SplitText Career Storyline */}
      <Timeline
        title="Career Storyline"
        periodLabel="2021 — 2025"
        backgroundColor="#fbe4d2"
        textColor="#0b0b0e"
        mutedTextColor="#221c18"
        activeColor="#d95d39"
        imageUrl={ACHIEVEMENT_PHOTOS.award4}
        imageAlt="Gauthaman stage recognition ceremony"
        topItems={TOP_JOURNEY_ITEMS}
        bottomItems={BOTTOM_JOURNEY_ITEMS}
        duration={1.3}
      />

      {/* 3. Full Experience, Education & Capabilities */}
      <div className="container pb-24 pt-12">
        <div className="glass-card feature-card reveal-on-scroll mb-12">
          <div className="feature-card__top">
            <span className="feature-card__badge">Full-Stack &amp; Data</span>
            <span className="feature-card__year">2021 — Present</span>
          </div>
          <h3>{PROFILE.greeting} {PROFILE.name}.</h3>
          <p>{PROFILE.overview}</p>
          <div className="tag-row">
            {PROFILE.roles.map((r) => (
              <span key={r} className="tag-chip">
                {r}
              </span>
            ))}
          </div>
          <div style={{ marginTop: "1.2rem", display: "flex", gap: "0.9rem", flexWrap: "wrap" }}>
            <Link to="/projects" className="btn-primary">
              View Projects <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-ghost">
              Contact Me
            </Link>
          </div>
        </div>

        <section className="section-pad" style={{ paddingTop: "1rem", paddingBottom: "2rem" }}>
          <span className="eyebrow">Work Experience</span>
          <h2 className="section-title">What I have done so far.</h2>
          <div style={{ marginTop: "2rem", display: "grid", gap: "1.5rem" }}>
            {EXPERIENCE.map((exp) => (
              <article key={exp.company} className="glass-card timeline-card reveal-on-scroll">
                <div className="timeline-card__head">
                  <div>
                    <span className="eyebrow">
                      <Briefcase size={13} /> {exp.duration}
                    </span>
                    <h3 className="timeline-card__title">{exp.role}</h3>
                    <p className="timeline-card__org">{exp.company}</p>
                  </div>
                  <span className="timeline-card__period">{exp.period}</span>
                </div>
                <p style={{ color: "var(--text-secondary)" }}>{exp.summary}</p>
                <ul className="timeline-list">
                  {exp.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="tag-row" style={{ marginTop: "1.4rem" }}>
                  {exp.tags.map((t) => (
                    <span key={t} className="tag-chip">
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-pad" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}>
          <span className="eyebrow">My Academic Background</span>
          <h2 className="section-title">Education.</h2>
          <div style={{ marginTop: "2rem", display: "grid", gap: "1.5rem" }}>
            {EDUCATION.map((edu) => (
              <article key={edu.institution} className="glass-card timeline-card reveal-on-scroll">
                <div className="timeline-card__head">
                  <div>
                    <span className="eyebrow">
                      <GraduationCap size={13} /> {edu.shortCode}
                    </span>
                    <h3 className="timeline-card__title">{edu.degree}</h3>
                    <p className="timeline-card__org">{edu.institution}</p>
                  </div>
                  <span className="timeline-card__period">{edu.period}</span>
                </div>
                <p style={{ color: "var(--text-secondary)" }}>{edu.summary}</p>
                <div className="tag-row" style={{ marginTop: "1.4rem" }}>
                  {edu.highlights.map((h) => (
                    <span key={h} className="tag-chip">
                      {h}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-pad" style={{ paddingTop: "2rem", paddingBottom: 0 }}>
          <span className="eyebrow">Capabilities</span>
          <h2 className="section-title">Technical Arsenal.</h2>
          <div className="grid-3" style={{ marginTop: "2rem" }}>
            {SKILL_GROUPS.map((group) => (
              <article key={group.group} className="glass-card feature-card reveal-on-scroll">
                <h3>{group.group}</h3>
                <div className="tag-row">
                  {group.items.map((item) => (
                    <span key={item} className="tag-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
