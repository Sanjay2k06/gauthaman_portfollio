export interface SkillCardMeta {
  id: string;
  name: string;
  domain: string;
  tagline: string;
  logoPath: string;
  tone: "peach" | "apricot" | "dark";
}

export const ALL_PORTFOLIO_SKILLS: SkillCardMeta[] = [
  { id: "html5", name: "HTML5", domain: "Frontend", tagline: "Semantic Structure & Accessible DOM", logoPath: "/skill-logos/html5.png", tone: "peach" },
  { id: "css3", name: "CSS3", domain: "Frontend", tagline: "Responsive Grid, Flexbox & Motion", logoPath: "/skill-logos/css3.png", tone: "dark" },
  { id: "javascript", name: "JavaScript", domain: "Frontend • Core", tagline: "ES6+, Async Logic & Browser APIs", logoPath: "/skill-logos/javascript.png", tone: "apricot" },
  { id: "react", name: "React.js", domain: "Frontend", tagline: "Component Architecture & WebGL UI", logoPath: "/skill-logos/react.png", tone: "peach" },
  { id: "figma", name: "Figma", domain: "UI / UX Design", tagline: "Interactive Prototypes & Systems", logoPath: "/skill-logos/figma.png", tone: "dark" },
  { id: "jquery", name: "jQuery", domain: "Frontend", tagline: "Fast DOM Utilities & Web Scripting", logoPath: "/skill-logos/jquery.png", tone: "apricot" },
  { id: "nodejs", name: "Node.js", domain: "Backend", tagline: "Event-Driven JavaScript Runtime", logoPath: "/skill-logos/nodejs.png", tone: "peach" },

  { id: "django", name: "Django", domain: "Backend", tagline: "Full-Stack MVC, ORM & Auth", logoPath: "/skill-logos/django.png", tone: "dark" },
  { id: "flask", name: "Flask", domain: "Backend", tagline: "Lightweight APIs & Microservices", logoPath: "/skill-logos/flask.png", tone: "apricot" },
  { id: "rest", name: "REST APIs", domain: "Backend", tagline: "Contract Design & High Throughput", logoPath: "/skill-logos/rest.png", tone: "peach" },
  { id: "mongodb", name: "MongoDB", domain: "Databases", tagline: "Flexible Document Data Modeling", logoPath: "/skill-logos/mongodb.png", tone: "dark" },
  { id: "mysql", name: "MySQL", domain: "Databases", tagline: "Relational Schemas & Query Tuning", logoPath: "/skill-logos/mysql.png", tone: "apricot" },
  { id: "aws", name: "AWS", domain: "Cloud & DevOps", tagline: "Cloud Compute, Storage & Deploy", logoPath: "/skill-logos/aws.png", tone: "peach" },
  { id: "azure", name: "Microsoft Azure", domain: "Cloud & DevOps", tagline: "Enterprise Cloud Apps & Services", logoPath: "/skill-logos/azure.png", tone: "dark" },

  { id: "gcp", name: "Google Cloud", domain: "Cloud & DevOps", tagline: "Scalable GCP Hosting & APIs", logoPath: "/skill-logos/gcp.png", tone: "apricot" },
  { id: "nginx", name: "NGINX", domain: "Cloud & DevOps", tagline: "Reverse Proxy & High-Speed Serving", logoPath: "/skill-logos/nginx.png", tone: "peach" },
  { id: "git", name: "Git", domain: "Version Control", tagline: "Distributed Branching & History", logoPath: "/skill-logos/git.png", tone: "dark" },
  { id: "github", name: "GitHub", domain: "Version Control", tagline: "Code Hosting, Reviews & Workflows", logoPath: "/skill-logos/github.png", tone: "apricot" },
  { id: "npm", name: "npm", domain: "Packages & CLI", tagline: "Package Tooling & Build Scripts", logoPath: "/skill-logos/npm.png", tone: "peach" },
  { id: "python", name: "Python", domain: "Backend • AI • ETL", tagline: "APIs, Scripting, ML & Automation", logoPath: "/skill-logos/python.png", tone: "dark" },
  { id: "opencv", name: "OpenCV", domain: "AI & Vision", tagline: "Real-Time Computer Vision", logoPath: "/skill-logos/opencv.png", tone: "apricot" },

  { id: "keras", name: "Keras", domain: "AI & ML", tagline: "Rapid Deep Learning Prototyping", logoPath: "/skill-logos/keras.png", tone: "peach" },
  { id: "tensorflow", name: "TensorFlow", domain: "AI & ML", tagline: "Production Neural Networks", logoPath: "/skill-logos/tensorflow.png", tone: "dark" },
  { id: "pytorch", name: "PyTorch", domain: "AI & ML", tagline: "Dynamic Tensors & Research Models", logoPath: "/skill-logos/pytorch.png", tone: "apricot" },
  { id: "caffe", name: "Caffe", domain: "AI & ML", tagline: "Convolutional Vision Inference", logoPath: "/skill-logos/caffe.png", tone: "peach" },
  { id: "matplotlib", name: "Matplotlib", domain: "Data Science", tagline: "Analytical Plots & Visual Insights", logoPath: "/skill-logos/matplotlib.png", tone: "dark" },
  { id: "numpy", name: "NumPy", domain: "Data Science", tagline: "Vectorized N-Dimensional Arrays", logoPath: "/skill-logos/numpy.png", tone: "apricot" },
  { id: "pandas", name: "Pandas", domain: "Data Science", tagline: "DataFrames, Wrangling & Analysis", logoPath: "/skill-logos/pandas.png", tone: "peach" },

  { id: "selenium", name: "Selenium", domain: "Testing & QA", tagline: "Automated Browser Regression", logoPath: "/skill-logos/selenium.png", tone: "dark" },
  { id: "java", name: "Java", domain: "Programming", tagline: "Object-Oriented Systems & DSA", logoPath: "/skill-logos/java.png", tone: "apricot" },
  { id: "powershell", name: "PowerShell", domain: "Shells & CLI", tagline: "Automation & Windows Tooling", logoPath: "/skill-logos/powershell.png", tone: "peach" },
  { id: "terminal", name: "Windows Terminal", domain: "Shells & CLI", tagline: "Multi-Shell Developer Workflow", logoPath: "/skill-logos/terminal.png", tone: "dark" },
  { id: "canva", name: "Canva", domain: "Visual Design", tagline: "Editorial & Presentation Design", logoPath: "/skill-logos/canva.png", tone: "apricot" },
  { id: "cisco", name: "Cisco", domain: "Networking", tagline: "Routing, Switching & Security", logoPath: "/skill-logos/cisco.png", tone: "peach" },
  { id: "pihole", name: "Pi-hole", domain: "Network Security", tagline: "Network-Wide DNS Sinkhole", logoPath: "/skill-logos/pihole.png", tone: "dark" },
  { id: "raspberrypi", name: "Raspberry Pi", domain: "Embedded & IoT", tagline: "Edge Computing & Hardware", logoPath: "/skill-logos/raspberrypi.png", tone: "apricot" },
];

function drawRoundedBox(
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

export function renderSkillCardCanvas(
  skill: SkillCardMeta,
  index: number,
  total: number,
  w = 450,
  h = 600,
  logoImg?: HTMLImageElement
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const isDark = skill.tone === "dark";
  const bgTop =
    skill.tone === "dark"
      ? "#171414"
      : skill.tone === "apricot"
        ? "#fad4b4"
        : "#fbe4d2";
  const bgBottom =
    skill.tone === "dark"
      ? "#0b0b0e"
      : skill.tone === "apricot"
        ? "#f3be94"
        : "#f5d0b5";
  const ink = isDark ? "#fbe4d2" : "#0b0b0e";
  const muted = isDark ? "rgba(251, 228, 210, 0.72)" : "rgba(11, 11, 14, 0.7)";
  const coral = "#d95d39";

  // Match site's warm peach / apricot / obsidian card gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative glow orb matching HangingGlassGallery style
  const orb = ctx.createRadialGradient(w * 0.84, h * 0.14, 8, w * 0.84, h * 0.14, w * 0.65);
  orb.addColorStop(0, isDark ? "rgba(217, 93, 57, 0.28)" : "rgba(255, 255, 255, 0.52)");
  orb.addColorStop(1, "transparent");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Clean hairline card border
  const pad = Math.round(w * 0.08);
  ctx.strokeStyle = isDark ? "rgba(251, 228, 210, 0.22)" : "rgba(11, 11, 14, 0.14)";
  ctx.lineWidth = Math.max(1.5, w * 0.004);
  drawRoundedBox(ctx, 2, 2, w - 4, h - 4, Math.round(w * 0.048));
  ctx.stroke();

  // Top Header Row: coral domain pill + count
  ctx.font = `italic 700 ${Math.round(w * 0.042)}px "Segoe UI", system-ui, sans-serif`;
  const domText = skill.domain.toUpperCase();
  const domW = ctx.measureText(domText).width + w * 0.1;
  drawRoundedBox(ctx, pad, pad, domW, w * 0.092, w * 0.046);
  ctx.fillStyle = coral;
  ctx.fill();
  ctx.fillStyle = "#fff9f4";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(domText, pad + w * 0.05, pad + w * 0.047);

  ctx.fillStyle = muted;
  ctx.textAlign = "right";
  ctx.fillText(
    `${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`,
    w - pad,
    pad + w * 0.047
  );

  // Center Obsidian Circular Medallion (#050817 matches extracted PNG logo background seamlessly)
  const logoCx = w * 0.5;
  const logoCy = h * 0.43;
  const medallionR = w * 0.295;

  ctx.save();
  ctx.beginPath();
  ctx.arc(logoCx, logoCy, medallionR, 0, Math.PI * 2);
  ctx.fillStyle = "#050817";
  ctx.fill();
  ctx.lineWidth = Math.max(2, w * 0.007);
  ctx.strokeStyle = isDark ? "rgba(251, 228, 210, 0.34)" : "rgba(11, 11, 14, 0.22)";
  ctx.stroke();
  ctx.clip();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const imgSize = medallionR * 1.92;
    ctx.drawImage(
      logoImg,
      logoCx - imgSize * 0.5,
      logoCy - imgSize * 0.5,
      imgSize,
      imgSize
    );
  }
  ctx.restore();

  // Skill Name (bold italic matching portfolio headings)
  const maxNameW = w - pad * 2;
  let namePx = Math.round(w * 0.118);
  ctx.font = `italic 900 ${namePx}px "Segoe UI", system-ui, sans-serif`;
  const measured = ctx.measureText(skill.name).width;
  if (measured > maxNameW) {
    namePx = Math.max(18, Math.floor(namePx * (maxNameW / measured)));
  }
  ctx.font = `italic 900 ${namePx}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(skill.name, pad, h * 0.785);

  // Coral accent rule
  ctx.fillStyle = coral;
  drawRoundedBox(ctx, pad, h * 0.81, w * 0.16, 4, 2);
  ctx.fill();

  // Tagline
  ctx.font = `italic 600 ${Math.round(w * 0.044)}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = muted;
  const words = skill.tagline.split(" ");
  let line = "";
  let ly = h * 0.87;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxNameW && line) {
      ctx.fillText(line, pad, ly);
      line = word;
      ly += w * 0.058;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, pad, ly);

  return c;
}
