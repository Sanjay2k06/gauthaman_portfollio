import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import CinematicHero from "@/components/CinematicHero";
import GlyphPortal from "@/components/ui/glyph-portal";
import InfiniteMenu from "@/components/ui/InfiniteMenu";
import {
  ScrollPortraitWall,
  type Speaker,
} from "@/components/ui/scroll-portrait-wall";
import {
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
} from "@/data/portfolioData";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import "@/pages/Pages.css";

export default function HomePage() {
  useScrollReveal([]);
  const navigate = useNavigate();

  // 3 Projects rendered inside the full-space InfiniteMenu sphere
  const featuredProjects = PROJECTS.slice(0, 3);
  const infiniteMenuItems = featuredProjects.map((project) => ({
    image: project.image,
    title: project.shortTitle,
    description: `${project.subtitle} — ${project.tags.slice(0, 3).map((t) => `#${t}`).join(" ")}`,
    link: project.id === "cop-chatbot-ai" ? CERTIFICATES[0].credentialUrl : `/projects/${project.id}`,
  }));

  // Certificate & Honor items scattered across the ScrollPortraitWall
  const wallAchievements: Speaker[] = [
    ...CERTIFICATES.map((cert) => ({
      name: cert.title,
      role: cert.highlight,
      src: cert.image,
      href: cert.credentialUrl,
    })),
    {
      name: "Cognizant Data & ETL",
      role: "Internship 2025",
      src: "/images/cert-ml-hardware.jpg",
      href: "/about",
    },
    {
      name: "B.Tech CSBS — Panimalar",
      role: "2021 — 2025",
      src: "/images/gauthaman-portrait.jpg",
      href: "/about",
    },
    {
      name: "TAS Organic Heritage",
      role: "Django Platform",
      src: "/images/project-tas.jpg",
      href: "/projects/tas",
    },
    {
      name: "Holy Motors Mobility",
      role: "Full-Stack Web",
      src: "/images/project-holy-motors.jpg",
      href: "/projects/holy-motors",
    },
  ];

  return (
    <div className="home-page">
      {/* Scroll-Only Video Reveal Hero (No auto-play, no peach tint over video, sequential italic text) */}
      <CinematicHero />

      <div className="home-sections">
        {/* 1. About Me / Overview + Experience + Education via GlyphPortal */}
        <GlyphPortal
          word="ABOUT"
          scrollLength={2.2}
          interactive={true}
          enterLabel="Enter About Me"
          fontFamily='"Arial Black", "Arial", sans-serif'
          fontWeight={900}
          style={{
            "--gp-paper": "#fbe4d2",
            "--gp-ink": "#0b0b0e",
            "--gp-field": "#f5d0b5",
            "--gp-foreground": "#0b0b0e",
          }}
          front={
            <div className="container flex h-full flex-col justify-between py-24">
              <div className="text-center">
                <span className="eyebrow">About Me • Overview</span>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold italic text-[#221c18]">
                  HI, I&apos;m {PROFILE.name} — Pick a letter and scroll inside
                </p>
              </div>
            </div>
          }
        >
          <div className="container">
            <div className="section-header-row" style={{ marginBottom: "2rem" }}>
              <div>
                <span className="eyebrow">About Me</span>
                <h2 className="section-title">Overview.</h2>
              </div>
              <Link to="/about" className="btn-ghost">
                Full About &amp; Skills <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid-2" style={{ alignItems: "stretch" }}>
              <article className="glass-card feature-card">
                <div className="feature-card__top">
                  <span className="feature-card__badge">Full-Stack &amp; Data</span>
                  <span className="feature-card__year">2021 — Present</span>
                </div>
                <h3>{PROFILE.greeting} {PROFILE.name}</h3>
                <p>{PROFILE.overview}</p>
                <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "0.9rem" }}>
                  “{PROFILE.tagline}”
                </p>
                <div className="tag-row">
                  {PROFILE.roles.slice(0, 4).map((role) => (
                    <span key={role} className="tag-chip">
                      {role}
                    </span>
                  ))}
                </div>
              </article>

              <div style={{ display: "grid", gap: "1.25rem" }}>
                {EXPERIENCE.map((exp) => (
                  <article key={exp.company} className="glass-card timeline-card" style={{ padding: "1.6rem" }}>
                    <div className="timeline-card__head" style={{ marginBottom: "0.65rem" }}>
                      <div>
                        <span className="eyebrow">
                          <Briefcase size={12} /> Experience
                        </span>
                        <h3 className="timeline-card__title" style={{ fontSize: "1.25rem" }}>
                          {exp.role} — {exp.company}
                        </h3>
                      </div>
                      <span className="timeline-card__period">{exp.period}</span>
                    </div>
                    <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                      {exp.summary}
                    </p>
                  </article>
                ))}

                {EDUCATION.map((edu) => (
                  <article key={edu.institution} className="glass-card timeline-card" style={{ padding: "1.6rem" }}>
                    <div className="timeline-card__head" style={{ marginBottom: "0.65rem" }}>
                      <div>
                        <span className="eyebrow">
                          <GraduationCap size={12} /> Education
                        </span>
                        <h3 className="timeline-card__title" style={{ fontSize: "1.25rem" }}>
                          {edu.shortCode} — {edu.institution}
                        </h3>
                      </div>
                      <span className="timeline-card__period">{edu.period}</span>
                    </div>
                    <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                      {edu.degree}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </GlyphPortal>

        {/* 2. Featured Projects — Full-Space Borderless <InfiniteMenu /> */}
        <section className="w-full bg-[var(--bg-void)] pt-12" aria-label="Featured Projects">
          <div className="container">
            <div className="section-header-row reveal-on-scroll" style={{ marginBottom: "1rem" }}>
              <div>
                <span className="eyebrow">My Work</span>
                <h2 className="section-title">Featured Projects.</h2>
                <p className="section-lead">
                  Drag and spin the interactive 3D project sphere below, or inspect all three builds directly.
                </p>
              </div>
              <Link to="/projects" className="btn-ghost">
                Explore All Projects <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div
            className="reveal-on-scroll w-full overflow-hidden"
            style={{
              height: "92vh",
              minHeight: 640,
              position: "relative",
              background: "var(--bg-void)",
            }}
          >
            <InfiniteMenu
              items={infiniteMenuItems}
              count={160}
              tileSize={0.63}
              roundness={0.2}
              zoom={1.65}
              pullBack={1}
              stretch={0.6}
              inertia={0.6}
              autoplay={3}
              grayscale={false}
              dim={0.35}
              intro={true}
              showInfo={true}
              theme="light"
              accentColor="#0b0b0e"
              backgroundColor="#fbe4d2"
              onItemClick={(item) => {
                if (!item.link) return;
                if (item.link.startsWith("http")) {
                  window.open(item.link, "_blank", "noopener,noreferrer");
                } else {
                  navigate(item.link);
                }
              }}
            />
          </div>
        </section>

        {/* 3. Certificates & Honors — GSAP ScrollPortraitWall */}
        <ScrollPortraitWall
          title="Certificates & Honors."
          date="2022 — 2025 • WHAT I HAVE ACHIEVED"
          hint=""
          speakers={wallAchievements}
          columns={4}
          showCaptions={true}
        />

        {/* 4. Simple Contact Redirect CTA */}
        <section className="section-pad container">
          <div className="glass-card cta-banner reveal-on-scroll">
            <div>
              <span className="eyebrow">Get In Touch</span>
              <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
                Let&apos;s build something remarkable.
              </h2>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                Ready to collaborate on Full-Stack web platforms, Python/Django backends, or Data Engineering?
              </p>
            </div>
            <Link to="/contact" className="btn-primary">
              Contact Me <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
