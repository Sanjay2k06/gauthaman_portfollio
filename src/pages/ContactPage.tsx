import { PaperPlane, type PaperPlaneData } from "@/components/ui/paper-plane";
import { PROFILE } from "@/data/portfolioData";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import "@/pages/Pages.css";

const WHATSAPP_NUMBER = "916385161369"; // +91 63851 61369

function buildWhatsAppUrl(data: PaperPlaneData): string {
  const messageLines = [
    `Hello ${PROFILE.name},`,
    "",
    `Name: ${data.name.trim() || "Visitor"}`,
    `Email: ${data.email.trim()}`,
    "",
    "Message:",
    data.message.trim(),
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageLines)}`;
}

export default function ContactPage() {
  useScrollReveal([]);

  const handleFlightComplete = (data: PaperPlaneData) => {
    const whatsappUrl = buildWhatsAppUrl(data);
    const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.assign(whatsappUrl);
    }
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="mb-8">
          <span className="eyebrow">Get In Touch</span>
          <h1 className="section-title">Contact.</h1>
          <p className="section-lead" style={{ maxWidth: "75ch" }}>
            Let&apos;s work together to bring your ideas to life — whether it&apos;s Full-Stack development, Django/Flask backends, React interfaces, or Data Engineering.
          </p>
        </div>

        <div className="reveal-on-scroll w-full">
          <PaperPlane
            fullWidth
            to={PROFILE.name}
            placeholder="Tell me about your project, role, or idea..."
            namePlaceholder="Enter your full name"
            emailPlaceholder="you@example.com"
            sentTitle="Flying to WhatsApp (+91 63851 61369)"
            sentActionLabel="Open in WhatsApp (+91 63851 61369)"
            getSentHref={buildWhatsAppUrl}
            accent="#d95d39"
            watermark={false}
            onComplete={handleFlightComplete}
          />
        </div>
      </div>
    </div>
  );
}
