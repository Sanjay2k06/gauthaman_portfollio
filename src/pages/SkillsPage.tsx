import { useMemo, useState } from "react";
import GlassCarousel, {
  type CarouselItem,
} from "@/components/ui/glass-carousel";
import {
  ALL_PORTFOLIO_SKILLS,
  renderSkillCardCanvas,
} from "@/components/ui/glass-carousel-utils/skill-cards";
import HangingGlassGallery, {
  type GlassImage,
} from "@/components/ui/hanging-glass-gallery";
import { PROFILE } from "@/data/portfolioData";

interface SkillDomain {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  items: string[];
  tone: "peach" | "dark" | "apricot";
}

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: "frontend",
    title: "Frontend",
    subtitle: "Interactive Web & UI",
    description:
      "Crafting responsive interfaces, interactive animations, and component-driven experiences.",
    items: ["HTML5", "CSS3", "JavaScript", "React.js", "jQuery"],
    tone: "peach",
  },
  {
    id: "backend",
    title: "Backend",
    subtitle: "Frameworks & APIs",
    description:
      "Designing scalable REST APIs, full-stack server applications, and high-throughput web backends.",
    items: ["Python", "Django", "Flask", "Node.js", "REST APIs"],
    tone: "dark",
  },
  {
    id: "databases",
    title: "Databases",
    subtitle: "Relational & NoSQL",
    description:
      "Structured relational schemas, query optimization, and document-oriented storage systems.",
    items: ["MongoDB", "MySQL"],
    tone: "apricot",
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    subtitle: "Deep Learning & Vision",
    description:
      "Building computer vision pipelines, neural networks, and predictive maintenance ML models.",
    items: ["OpenCV", "TensorFlow", "Keras", "PyTorch", "Caffe"],
    tone: "dark",
  },
  {
    id: "data-science",
    title: "Data Science",
    subtitle: "Analytics & Visualization",
    description:
      "Numerical computing, structured dataframe processing, and analytical visual insights.",
    items: ["NumPy", "Pandas", "Matplotlib"],
    tone: "peach",
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    subtitle: "Infrastructure & Serving",
    description:
      "Cloud platform deployments, reverse proxy web serving, and scalable production environments.",
    items: ["AWS", "Microsoft Azure", "Google Cloud", "NGINX"],
    tone: "apricot",
  },
  {
    id: "version-control",
    title: "Version Control",
    subtitle: "Collaboration & Packages",
    description:
      "Clean branching workflows, package management, and collaborative source control.",
    items: ["Git", "GitHub", "npm"],
    tone: "dark",
  },
  {
    id: "testing-automation",
    title: "Testing & Automation",
    subtitle: "Browser & QA Automation",
    description:
      "End-to-end automated browser flows and reliable functional regression testing.",
    items: ["Selenium"],
    tone: "peach",
  },
  {
    id: "programming",
    title: "Programming",
    subtitle: "Core Languages",
    description:
      "Object-oriented and scripting foundations for algorithms, systems, and web platforms.",
    items: ["Python", "Java", "JavaScript"],
    tone: "apricot",
  },
  {
    id: "tools-platforms",
    title: "Tools & Platforms",
    subtitle: "Design, Networking & Hardware",
    description:
      "UI design prototyping, shell scripting, embedded hardware, network security & DNS filtering.",
    items: [
      "Figma",
      "Canva",
      "Cisco",
      "PowerShell",
      "Windows Terminal",
      "Raspberry Pi",
      "Pi-hole",
    ],
    tone: "dark",
  },
];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxW && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders a razor-sharp 900x1167 graphic texture for each Skill Domain
 * directly onto an offscreen canvas for the 3D WebGL glass panes.
 */
function buildSkillPaneDataUrl(domain: SkillDomain, index: number): string {
  if (typeof document === "undefined") return "/images/project-tas.jpg";

  const W = 900;
  const H = 1167; // matches 2.7 : 3.5 glass pane ratio
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "/images/project-tas.jpg";

  const isDark = domain.tone === "dark";
  const bgTop =
    domain.tone === "dark"
      ? "#161414"
      : domain.tone === "apricot"
        ? "#fad4b4"
        : "#fbe4d2";
  const bgBottom =
    domain.tone === "dark"
      ? "#0b0b0e"
      : domain.tone === "apricot"
        ? "#f3be94"
        : "#f5d0b5";
  const ink = isDark ? "#fbe4d2" : "#0b0b0e";
  const muted = isDark ? "rgba(251, 228, 210, 0.72)" : "rgba(11, 11, 14, 0.68)";
  const accent = "#d95d39";

  // Gradient card canvas background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glow orb
  const orb = ctx.createRadialGradient(W * 0.82, H * 0.16, 10, W * 0.82, H * 0.16, 460);
  orb.addColorStop(0, isDark ? "rgba(217, 93, 57, 0.28)" : "rgba(255, 255, 255, 0.52)");
  orb.addColorStop(1, "transparent");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, W, H);

  const pad = 74;

  // Top Header Row: index badge + skill count
  const numLabel = `${String(index + 1).padStart(2, "0")} / ${String(SKILL_DOMAINS.length).padStart(2, "0")}`;
  ctx.font = 'italic 700 24px "Segoe UI", system-ui, sans-serif';
  const badgeW = ctx.measureText(numLabel).width + 52;
  drawRoundedRectPath(ctx, pad, pad, badgeW, 52, 26);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = "#fff9f4";
  ctx.textBaseline = "middle";
  ctx.fillText(numLabel, pad + 26, pad + 26);

  const countLabel = `${domain.items.length} SKILLS`;
  ctx.font = 'italic 700 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = muted;
  ctx.textAlign = "right";
  ctx.fillText(countLabel, W - pad, pad + 26);
  ctx.textAlign = "left";

  // Subtitle eyebrow
  ctx.font = 'italic 700 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(domain.subtitle.toUpperCase(), pad, 215);

  // Domain Title (large bold italic)
  ctx.font = 'italic 900 72px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = ink;
  const titleLines = wrapLines(ctx, domain.title, W - pad * 2);
  let cursorY = 295;
  for (const line of titleLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += 82;
  }

  // Divider accent bar
  ctx.fillStyle = accent;
  drawRoundedRectPath(ctx, pad, cursorY - 22, 110, 6, 3);
  ctx.fill();
  cursorY += 32;

  // Concise description
  ctx.font = 'italic 500 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = muted;
  const descLines = wrapLines(ctx, domain.description, W - pad * 2);
  for (const line of descLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += 44;
  }

  // Skill Pills wrapped cleanly inside lower portion
  let pillX = pad;
  let pillY = Math.max(cursorY + 46, 590);
  const pillH = 62;
  const gapX = 18;
  const gapY = 20;
  ctx.font = 'italic 700 28px "Segoe UI", system-ui, sans-serif';

  for (const item of domain.items) {
    const textW = ctx.measureText(item).width;
    const pillW = textW + 52;
    if (pillX + pillW > W - pad) {
      pillX = pad;
      pillY += pillH + gapY;
    }

    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = isDark ? "rgba(251, 228, 210, 0.14)" : "#0b0b0e";
    ctx.fill();
    if (isDark) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(251, 228, 210, 0.35)";
      ctx.stroke();
    }

    ctx.fillStyle = "#fbe4d2";
    ctx.textBaseline = "middle";
    ctx.fillText(item, pillX + 26, pillY + pillH / 2 + 1);
    pillX += pillW + gapX;
  }

  // Bottom signature watermark on pane
  ctx.font = 'italic 700 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = muted;
  ctx.fillText(`${PROFILE.name} • TAP TO SHATTER & REVEAL`, pad, H - pad + 8);

  return canvas.toDataURL("image/png");
}

export default function SkillsPage() {
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);

  const glassImages: GlassImage[] = useMemo(
    () =>
      SKILL_DOMAINS.map((domain, idx) => ({
        src: buildSkillPaneDataUrl(domain, idx),
        alt: `${domain.title}: ${domain.items.join(", ")}`,
      })),
    []
  );

  const skillCarouselItems: CarouselItem[] = useMemo(
    () =>
      ALL_PORTFOLIO_SKILLS.map((skill, idx) => ({
        title: skill.name,
        image: skill.logoPath,
        renderCanvas: (w, h) =>
          renderSkillCardCanvas(skill, idx, ALL_PORTFOLIO_SKILLS.length, w, h),
        renderWithImage: (w, h, img) =>
          renderSkillCardCanvas(
            skill,
            idx,
            ALL_PORTFOLIO_SKILLS.length,
            w,
            h,
            img
          ),
      })),
    []
  );

  const activeSkill =
    ALL_PORTFOLIO_SKILLS[activeSkillIdx] ?? ALL_PORTFOLIO_SKILLS[0];

  return (
    <div className="min-h-screen w-full bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* Section 1: Hanging Glass Domain Panes */}
      <HangingGlassGallery
        images={glassImages}
        eyebrow={PROFILE.roles.join(" • ")}
        title="Skills & Arsenal."
        caption="Every skill pane suspended in 3D glass — drag across domains or strike any pane to shatter and reveal."
        autoPlay={true}
        height="100svh"
      />

      {/* Section 2: Liquid Glass Lens Carousel — All 36 Skill Logos in Website Theme */}
      <section
        id="skills-glass-carousel"
        aria-label="Interactive Skill Logo Lens Carousel"
        className="relative h-svh min-h-[640px] w-full overflow-hidden bg-[var(--bg-void)] text-[var(--text-primary)]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto flex max-w-[1448px] flex-wrap items-end justify-between gap-4 px-5 pt-20 sm:px-8 sm:pt-8">
          <div>
            <span className="eyebrow">
              All {ALL_PORTFOLIO_SKILLS.length} Technologies • {activeSkill.domain}
            </span>
            <h2
              className="section-title"
              style={{ marginTop: "0.25rem", marginBottom: 0 }}
            >
              Skill Stack &amp; Logos.
            </h2>
          </div>
          <p className="m-0 max-w-md text-xs font-semibold italic text-[var(--text-secondary)] sm:text-sm">
            {activeSkill.tagline} — drag horizontally, use ← / → keys, or click the center skill to focus.
          </p>
        </div>

        <GlassCarousel
          items={skillCarouselItems}
          theme="peach"
          panelHeight={580}
          gap={18}
          entry={true}
          motion="full"
          autoDrift={true}
          onActiveChange={setActiveSkillIdx}
          className="h-full w-full"
        />
      </section>
    </div>
  );
}
