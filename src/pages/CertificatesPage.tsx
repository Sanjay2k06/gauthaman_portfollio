import { ExternalLink } from "lucide-react";
import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";
import CylinderTunnelGallery, {
  type TunnelImage,
} from "@/components/ui/cylinder-tunnel-gallery";
import { CERTIFICATES } from "@/data/portfolioData";
import "@/pages/Pages.css";

const achImg = (fileName: string) =>
  encodeURI(`/achivements/${fileName}`).replace(/\(/g, "%28").replace(/\)/g, "%29");

const CERTIFICATE_TUNNEL_IMAGES: TunnelImage[] = [
  ...CERTIFICATES.map((cert) => ({
    src: cert.image,
    alt: `${cert.title} — ${cert.award}`,
  })),
  {
    src: "/images/gauthaman-portrait.jpg",
    alt: "Gauthaman S — Credentials & Hackathon Honors",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.45 AM.jpeg"),
    alt: "On-Stage Recognition & Award Ceremony",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.46 AM.jpeg"),
    alt: "Academic & Hackathon Stage Portrait",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.47 AM.jpeg"),
    alt: "Jury Recognition & Innovation Award",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.48 AM.jpeg"),
    alt: "Honoring Technical Finalists",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.49 AM.jpeg"),
    alt: "Engineering Milestone Presentation",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.50 AM.jpeg"),
    alt: "Departmental Excellence Felicitation",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM.jpeg"),
    alt: "Team Collaboration & Mentorship Honor",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM (1).jpeg"),
    alt: "Cybersecurity & AI Prototype Showcase",
  },
  {
    src: achImg("WhatsApp Image 2026-12-07 at 8.49.07 AM.jpeg"),
    alt: "Verified Competition Finalist Stage",
  },
  {
    src: "/images/project-tas.jpg",
    alt: "TAS Organic Heritage Platform",
  },
  {
    src: "/images/project-holy-motors.jpg",
    alt: "Holy Motors Sustainable Mobility",
  },
];

const ARC_CERT_IMAGES = [
  "/images/cert-cyber-ai.jpg",
  achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM (1).jpeg"),
  "/images/cert-ml-hardware.jpg",
  achImg("WhatsApp Image 2026-12-07 at 8.48.47 AM.jpeg"),
];

const CREDENTIAL_ARC_ITEMS: ArcItem[] = CERTIFICATES.map((cert, idx) => ({
  image: ARC_CERT_IMAGES[idx % ARC_CERT_IMAGES.length],
  title: cert.title,
  caption: `${cert.highlight} • ${cert.date} — ${cert.award}`,
  href: cert.credentialUrl,
}));

export default function CertificatesPage() {
  return (
    <div className="bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* Full-Bleed Borderless 3D Cylindrical Tunnel Gallery */}
      <section className="m-0 w-full p-0" aria-label="3D Certificates Tunnel Gallery">
        <CylinderTunnelGallery
          images={CERTIFICATE_TUNNEL_IMAGES}
          mode="auto"
          height="100dvh"
          spin={1.5}
          backgroundColor="#fbe4d2"
          groutColor="#f3d5be"
        />
      </section>

      {/* Verified Records / Hackathons & Certifications — WebGL ArcGallery */}
      <section className="w-full overflow-hidden bg-[var(--bg-void)]" id="credentials-stage">
        <ArcGallery
          items={CREDENTIAL_ARC_ITEMS}
          curve={1}
          split={1}
          parallax={1}
          ratio={1.48}
          accent="#0b0b0e"
          ink="rgba(11, 11, 14, 0.72)"
          titleWeight={700}
          captionWeight={500}
          cursor={
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0b0b0e] text-[#fbe4d2] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.5)]">
              <ExternalLink size={18} />
            </span>
          }
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-[1448px] px-5 pt-[5svh] md:px-8">
            <span className="eyebrow">Verified Records</span>
            <h2 className="section-title" style={{ marginTop: "0.35rem" }}>
              Hackathons &amp; Certifications.
            </h2>
          </div>
        </ArcGallery>
      </section>
    </div>
  );
}
