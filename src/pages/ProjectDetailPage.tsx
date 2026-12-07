import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Layers } from "lucide-react";
import { PROJECTS } from "@/data/portfolioData";
import "@/pages/Pages.css";

interface ExtraWorkDetail {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  image: string;
  summary: string;
  details: string;
  tags: string[];
  metrics: string[];
  externalUrl?: string;
}

const EXTRA_WORKS: Record<string, ExtraWorkDetail> = {
  "informatica-etl": {
    id: "informatica-etl",
    title: "Informatica Cloud ETL Pipelines",
    subtitle: "Cognizant Data Engineering • 2025",
    year: "2025",
    image: "/images/cert-ml-hardware.jpg",
    summary:
      "Scalable on-premise and cloud ETL integration workflows built with Informatica PowerCenter, IICS, SQL, and Linux.",
    details:
      "Designed, developed, and deployed end-to-end data warehousing pipelines combining SQL transformations, Linux automation scripts, and hybrid cloud integration tasks across Informatica PowerCenter and IICS.",
    tags: ["SQL", "Python", "Linux", "Informatica PowerCenter", "IICS", "ETL"],
    metrics: ["Hybrid On-Prem & Cloud", "End-to-End ETL", "Cognizant Internship"],
  },
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();

  const project =
    PROJECTS.find((p) => p.id === id) ||
    (id ? EXTRA_WORKS[id] : undefined) ||
    PROJECTS[0];

  return (
    <div className="page-shell">
      <div className="container">
        <Link to="/projects" className="btn-ghost mb-8 inline-flex">
          <ArrowLeft size={16} /> Back to Projects Wheel
        </Link>

        <div className="about-hero-grid" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">
              <Layers size={13} /> {project.subtitle}
            </span>
            <h1 className="section-title">{project.title}</h1>
            <p className="section-lead">{project.summary}</p>
            <p style={{ color: "var(--text-secondary)", marginTop: "1rem" }}>
              {project.details}
            </p>

            <div className="tag-row" style={{ marginTop: "1.5rem" }}>
              {project.metrics.map((m) => (
                <span
                  key={m}
                  className="tag-chip"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    color: "var(--text-primary)",
                  }}
                >
                  {m}
                </span>
              ))}
            </div>

            <div className="tag-row" style={{ marginTop: "1rem" }}>
              {project.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  #{tag}
                </span>
              ))}
            </div>

            <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <Link to="/contact" className="btn-primary">
                Discuss This Project <ArrowUpRight size={16} />
              </Link>
              <Link to="/projects" className="btn-ghost">
                Explore Other Works
              </Link>
            </div>
          </div>

          <div className="portrait-frame" style={{ aspectRatio: "16 / 11" }}>
            <img src={project.image} alt={project.title} />
          </div>
        </div>
      </div>
    </div>
  );
}
