"use client";

import * as React from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, Award, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TunnelCertificateItem {
  id: string;
  title: string;
  award: string;
  date: string;
  highlight: string;
  description: string;
  credentialUrl: string;
  image?: string;
}

export interface PerspectiveTunnelHeroProps {
  items: TunnelCertificateItem[];
  className?: string;
}

const RING_COUNT = 8;

function TunnelFrameRing({
  index,
  progress,
}: {
  index: number;
  progress: MotionValue<number>;
}) {
  // Continuously travel forward through the Z-tunnel as user scrolls
  const z = useTransform(progress, (p) => {
    const loop = ((p * 2.4 + index / RING_COUNT) % 1);
    return -1400 + loop * 1650;
  });

  const opacity = useTransform(progress, (p) => {
    const loop = ((p * 2.4 + index / RING_COUNT) % 1);
    if (loop < 0.15) return loop / 0.15 * 0.45;
    if (loop > 0.85) return ((1 - loop) / 0.15) * 0.45;
    return 0.45;
  });

  const scale = useTransform(progress, (p) => {
    const loop = ((p * 2.4 + index / RING_COUNT) % 1);
    return 0.35 + loop * 1.15;
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ z, scale, opacity }}
      className="pointer-events-none absolute h-[58vh] w-[min(86vw,940px)] rounded-3xl border border-[var(--accent)]/25 shadow-[0_0_50px_var(--accent-soft)]"
    />
  );
}

function TunnelCard({
  item,
  index,
  total,
  progress,
}: {
  item: TunnelCertificateItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const step = 1 / total;
  const center = index * step + step * 0.5;
  const start = Math.max(0, center - step * 0.72);
  const peakIn = Math.max(0, center - step * 0.2);
  const peakOut = Math.min(1, center + step * 0.2);
  const end = Math.min(1, center + step * 0.72);

  // First card starts visible in focus; last card lingers cleanly at the end
  const z = useTransform(
    progress,
    [start, peakIn, peakOut, end],
    [index === 0 ? -120 : -920, 0, 0, index === total - 1 ? 40 : 420]
  );

  const scale = useTransform(
    progress,
    [start, peakIn, peakOut, end],
    [index === 0 ? 0.92 : 0.42, 1, 1, index === total - 1 ? 1.02 : 1.35]
  );

  const opacity = useTransform(
    progress,
    [start, peakIn, peakOut, end],
    [index === 0 ? 1 : 0, 1, 1, index === total - 1 ? 1 : 0]
  );

  // Subtle horizontal alternating drift inside the 3D tunnel
  const xOffset = index % 2 === 0 ? -12 : 12;
  const x = useTransform(
    progress,
    [start, peakIn, peakOut, end],
    [xOffset * 3, 0, 0, -xOffset * 4]
  );

  const pointerEvents = useTransform(opacity, (v) =>
    v > 0.45 ? "auto" : "none"
  );

  return (
    <motion.article
      style={{
        z,
        x,
        scale,
        opacity,
        pointerEvents,
        transformStyle: "preserve-3d",
      }}
      className="absolute flex w-[min(92vw,680px)] flex-col overflow-hidden rounded-3xl border border-[var(--accent)]/40 bg-[#0b0c12]/92 shadow-[0_36px_110px_rgba(0,0,0,0.92),0_0_70px_var(--accent-soft)] backdrop-blur-2xl md:flex-row"
    >
      {/* Visual Side */}
      <div className="relative h-52 w-full shrink-0 overflow-hidden bg-black md:h-auto md:w-[44%]">
        <img
          src={item.image || "/images/cert-cyber-ai.jpg"}
          alt={item.title}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0c12] via-black/20 to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0b0c12]/90" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent)] backdrop-blur-md">
          <Award className="h-3.5 w-3.5" />
          {item.highlight}
        </span>
      </div>

      {/* Content Side */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-6 sm:p-7">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
            0{index + 1} / 0{total} • {item.date}
          </span>
          <h3
            className="mt-2 text-2xl font-bold leading-tight text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {item.title}
          </h3>
          <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
            {item.award}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            {item.description}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2">
          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary px-5 py-2.5 text-xs"
          >
            See Credentials <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export function PerspectiveTunnelHero({
  items,
  className,
}: PerspectiveTunnelHeroProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const total = items.length;
  const [activeIdx, setActiveIdx] = React.useState(0);

  React.useEffect(() => {
    return scrollYProgress.on("change", (p) => {
      const next = Math.min(total - 1, Math.max(0, Math.floor(p * total)));
      setActiveIdx(next);
    });
  }, [scrollYProgress, total]);

  return (
    <section
      ref={containerRef}
      style={{ height: `${Math.max(2, total) * 95}vh` }}
      className={cn("relative w-full bg-black text-white", className)}
      aria-label="Certificates Perspective Tunnel"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-[calc(var(--nav-height)+1.5rem)] pb-8"
        style={{
          perspective: "1100px",
          perspectiveOrigin: "50% 52%",
        }}
      >
        {/* Radial Tunnel Vanishing Point Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-soft)] blur-[90px]"
        />

        {/* Section Header */}
        <div className="container relative z-20 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">What I Have Achieved</span>
            <h2 className="section-title" style={{ marginTop: "0.4rem" }}>
              Certificates &amp; Honors.
            </h2>
          </div>

          <Link to="/certificates" className="btn-ghost">
            View All Credentials <ArrowRight size={16} />
          </Link>
        </div>

        {/* 3D Perspective Tunnel Stage */}
        <div
          className="relative flex flex-1 items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {Array.from({ length: RING_COUNT }).map((_, ringIdx) => (
            <TunnelFrameRing
              key={ringIdx}
              index={ringIdx}
              progress={scrollYProgress}
            />
          ))}

          {items.map((item, idx) => (
            <TunnelCard
              key={item.id}
              item={item}
              index={idx}
              total={total}
              progress={scrollYProgress}
            />
          ))}
        </div>

        {/* Bottom Tunnel Depth Telemetry */}
        <div className="container relative z-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {items.map((item, idx) => (
              <span
                key={item.id}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  idx === activeIdx
                    ? "w-10 bg-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]"
                    : "w-3 bg-white/20"
                )}
              />
            ))}
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
            Scroll through perspective tunnel • 0{activeIdx + 1} / 0{total}
          </span>
        </div>
      </div>
    </section>
  );
}

export default PerspectiveTunnelHero;
