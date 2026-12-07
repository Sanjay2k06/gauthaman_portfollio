"use client";

import { useRef, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Award, ExternalLink } from "lucide-react";

export interface HeroParallaxAsset {
  src: string;
  alt: string;
  start: number;
  end: number;
  className: string;
  title?: string;
  subtitle?: string;
  date?: string;
  href?: string;
}

export interface HeroScheduleEntry {
  id?: string;
  title: string;
  date: string;
  location: string;
  subtitle?: string;
  description?: string;
  href?: string;
  highlight?: string;
  image?: string;
}

export interface SmoothScrollHeroProps {
  centerImage?: string;
  centerTitle?: string;
  centerSubtitle?: string;
  parallaxAssets?: HeroParallaxAsset[];
  scheduleId?: string;
  scheduleTitle?: string;
  items?: HeroScheduleEntry[];
  filterSlot?: ReactNode;
  showInlineNav?: boolean;
}

const DEFAULT_PARALLAX_ASSETS: HeroParallaxAsset[] = [
  {
    src: "/images/cert-cyber-ai.jpg",
    alt: "Thoothukudi Cyber Hackathon — Best Prototype Award",
    start: -180,
    end: 180,
    className: "w-2/5 rounded-2xl shadow-2xl overflow-hidden",
  },
  {
    src: "/images/cert-ml-hardware.jpg",
    alt: "Smart India Hackathon Hardware — National Finalist",
    start: 180,
    end: -220,
    className: "mx-auto w-3/5 rounded-2xl shadow-2xl overflow-hidden",
  },
  {
    src: "/images/cert-cyber-ai.jpg",
    alt: "TN-Skills — Cyber Security Competition",
    start: -160,
    end: 180,
    className: "ml-auto w-2/5 rounded-2xl shadow-2xl overflow-hidden",
  },
  {
    src: "/images/cert-ml-hardware.jpg",
    alt: "Smart India Hackathon Software — Bulk Mail Service",
    start: 0,
    end: -420,
    className: "ml-12 md:ml-24 w-5/12 rounded-2xl shadow-2xl overflow-hidden",
  },
];

const SECTION_HEIGHT = 1500;

export const SmoothScrollHero = ({
  centerImage = "/images/cert-cyber-ai.jpg",
  centerTitle = "Certificates & Honors",
  centerSubtitle = "Scroll to reveal national hackathons, cybersecurity competitions & verified credentials",
  parallaxAssets,
  items,
  scheduleId = "credentials-stage",
  showInlineNav = false,
}: SmoothScrollHeroProps) => {
  const resolvedAssets: HeroParallaxAsset[] =
    parallaxAssets ??
    (items && items.length > 0
      ? items.slice(0, 4).map((item, idx) => ({
          ...DEFAULT_PARALLAX_ASSETS[idx % DEFAULT_PARALLAX_ASSETS.length],
          src: item.image || DEFAULT_PARALLAX_ASSETS[idx % DEFAULT_PARALLAX_ASSETS.length].src,
          alt: item.title,
          title: item.title,
          subtitle: item.subtitle,
          date: item.date,
          href: item.href,
        }))
      : DEFAULT_PARALLAX_ASSETS);

  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2 }}>
      <div className="bg-[var(--bg-void)] text-[var(--text-primary)]">
        {showInlineNav && <HeroInlineNav scheduleId={scheduleId} />}
        <HeroStage
          centerImage={centerImage}
          centerTitle={centerTitle}
          centerSubtitle={centerSubtitle}
          parallaxAssets={resolvedAssets}
          scheduleId={scheduleId}
        />
      </div>
    </ReactLenis>
  );
};

const HeroInlineNav = ({ scheduleId }: { scheduleId: string }) => {
  return (
    <nav className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-3 text-[#0b0b0e]">
      <Award className="h-6 w-6 text-[#0b0b0e]" />
      <button
        type="button"
        onClick={() => {
          document.getElementById(scheduleId)?.scrollIntoView({
            behavior: "smooth",
          });
        }}
        className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#221c18] hover:text-black"
      >
        CREDENTIALS <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
};

const HeroStage = ({
  centerImage,
  centerTitle,
  centerSubtitle,
  parallaxAssets,
  scheduleId,
}: {
  centerImage: string;
  centerTitle: string;
  centerSubtitle: string;
  parallaxAssets: HeroParallaxAsset[];
  scheduleId: string;
}) => {
  return (
    <div
      id={scheduleId}
      style={{ height: `calc(${SECTION_HEIGHT}px + 100vh)` }}
      className="relative w-full"
    >
      <CenterImage
        imageUrl={centerImage}
        title={centerTitle}
        subtitle={centerSubtitle}
      />

      <ParallaxImages assets={parallaxAssets} />

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-b from-transparent to-[var(--bg-void)]" />
    </div>
  );
};

const CenterImage = ({
  imageUrl,
  title,
  subtitle,
}: {
  imageUrl: string;
  title: string;
  subtitle: string;
}) => {
  const { scrollY } = useScroll();

  const clip1 = useTransform(scrollY, [0, 1500], [25, 0]);
  const clip2 = useTransform(scrollY, [0, 1500], [75, 100]);

  const clipPath = useMotionTemplate`polygon(${clip1}% ${clip1}%, ${clip2}% ${clip1}%, ${clip2}% ${clip2}%, ${clip1}% ${clip2}%)`;

  const backgroundSize = useTransform(
    scrollY,
    [0, SECTION_HEIGHT + 500],
    ["165%", "100%"]
  );
  const opacity = useTransform(
    scrollY,
    [SECTION_HEIGHT, SECTION_HEIGHT + 500],
    [1, 0]
  );

  const titleOpacity = useTransform(scrollY, [0, 420], [1, 0]);
  const titleY = useTransform(scrollY, [0, 420], [0, -32]);

  return (
    <motion.div
      className="sticky top-0 h-screen w-full overflow-hidden"
      style={{
        clipPath,
        backgroundSize,
        opacity,
        backgroundImage: `linear-gradient(180deg, rgba(251,228,210,0.74) 0%, rgba(251,228,210,0.62) 55%, rgba(251,228,210,0.96) 100%), url(${imageUrl})`,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <motion.div
        style={{ opacity: titleOpacity, y: titleY }}
        className="container flex h-full flex-col items-center justify-center px-6 text-center"
      >
        <span className="eyebrow mb-4">Extracurricular / Achievements</span>
        <h1
          className="max-w-4xl text-4xl font-extrabold tracking-tight text-[#0b0b0e] sm:text-6xl md:text-7xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm font-medium text-[#221c18] sm:text-base">
          {subtitle}
        </p>
      </motion.div>
    </motion.div>
  );
};

const ParallaxImages = ({ assets }: { assets: HeroParallaxAsset[] }) => {
  return (
    <div className="relative z-10 mx-auto max-w-5xl space-y-24 px-4 pt-[200px]">
      {assets.map((asset, idx) => (
        <ParallaxImg key={`${asset.alt}-${idx}`} asset={asset} />
      ))}
    </div>
  );
};

const ParallaxImg = ({ asset }: { asset: HeroParallaxAsset }) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`${asset.start}px end`, `end ${asset.end * -1}px`],
  });

  const opacity = useTransform(scrollYProgress, [0.75, 1], [1, 0]);
  const scale = useTransform(scrollYProgress, [0.75, 1], [1, 0.85]);

  const y = useTransform(scrollYProgress, [0, 1], [asset.start, asset.end]);
  const transform = useMotionTemplate`translateY(${y}px) scale(${scale})`;

  return (
    <motion.div
      ref={ref}
      className={`relative group ${asset.className}`}
      style={{ transform, opacity }}
    >
      <img
        src={asset.src}
        alt={asset.alt}
        className="h-full w-full object-cover"
      />
      {asset.title && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#fbe4d2] via-[#fbe4d2]/90 to-transparent p-4 sm:p-5">
          {asset.date && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4f3f36]">
              {asset.date}
            </span>
          )}
          <h3
            className="mt-0.5 text-base font-bold text-[#0b0b0e] sm:text-lg"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {asset.title}
          </h3>
          {asset.subtitle && (
            <p className="text-xs font-medium text-[#221c18]">{asset.subtitle}</p>
          )}
          {asset.href && (
            <a
              href={asset.href}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#0b0b0e] hover:underline"
            >
              See Credentials <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default SmoothScrollHero;
