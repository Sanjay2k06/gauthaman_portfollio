"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Award, ExternalLink, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CurvedCarouselItem {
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

export interface CurvedCarouselProps {
  items: CurvedCarouselItem[];
  className?: string;
  /** Interval in ms between automatic right-to-left advances. @default 4000 */
  autoPlayMs?: number;
  /** Controlled index driven by scroll lock. */
  scrollIndex?: number;
}

function wrapOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - active;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function CurvedCarousel({
  items,
  className,
  autoPlayMs = 4000,
  scrollIndex = 0,
}: CurvedCarouselProps) {
  const [autoOffset, setAutoOffset] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [stageWidth, setStageWidth] = React.useState(1280);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const dragStartX = React.useRef<number | null>(null);

  const count = items.length;
  const active = count > 0 ? ((scrollIndex + autoOffset) % count + count) % count : 0;

  React.useEffect(() => {
    setAutoOffset(0);
  }, [count]);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Auto scroll right-to-left every 4 seconds
  React.useEffect(() => {
    if (paused || count <= 1 || autoPlayMs <= 0) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setAutoOffset((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [paused, count, autoPlayMs]);

  const step = React.useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setAutoOffset((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  if (!count) return null;

  const isCompact = stageWidth < 740;
  const xSpread = isCompact ? Math.max(250, stageWidth * 0.62) : Math.min(480, stageWidth * 0.36);
  const zCurve = isCompact ? 150 : 210;
  const rotAngle = isCompact ? 24 : 30;

  return (
    <div
      className={cn("relative w-full select-none", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Full-Width 3D Curved Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Achievements and Credentials 3D Curved Carousel"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (dragStartX.current === null) return;
          const dx = e.clientX - dragStartX.current;
          dragStartX.current = null;
          if (Math.abs(dx) > 40) {
            step(dx < 0 ? 1 : -1);
          }
        }}
        className="relative flex h-[540px] w-full cursor-grab items-center justify-center overflow-hidden outline-none active:cursor-grabbing sm:h-[600px]"
        style={{
          perspective: "1600px",
          perspectiveOrigin: "50% 48%",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-8 mx-auto h-28 w-4/5 rounded-full bg-[var(--accent-soft)] blur-3xl"
        />

        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {items.map((item, idx) => {
            const offset = wrapOffset(idx, active, count);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = absOffset <= 2;

            // Cards enter from right (+x) and slide smoothly right-to-left (-x)
            const translateX = offset * xSpread;
            const translateZ = -Math.pow(absOffset, 1.3) * zCurve;
            const rotateY = -offset * rotAngle;
            const translateY = Math.pow(absOffset, 1.35) * 16;
            const scale = isCenter ? 1 : Math.max(0.8, 1 - absOffset * 0.1);
            const opacity = !visible ? 0 : isCenter ? 1 : Math.max(0.45, 1 - absOffset * 0.28);

            return (
              <motion.article
                key={item.id ?? item.title}
                onClick={() => {
                  if (!isCenter) step(offset);
                }}
                animate={{
                  x: translateX,
                  y: translateY,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 170,
                  damping: 24,
                  mass: 0.92,
                }}
                style={{
                  transformStyle: "preserve-3d",
                  zIndex: 30 - Math.round(absOffset * 10),
                  pointerEvents: visible ? "auto" : "none",
                }}
                className={cn(
                  "absolute flex w-[min(90vw,540px)] flex-col overflow-hidden rounded-3xl backdrop-blur-xl transition-colors duration-300 sm:w-[min(78vw,580px)]",
                  isCenter
                    ? "bg-[#0e1017]/95 shadow-[0_32px_95px_rgba(0,0,0,0.88),0_0_55px_var(--accent-soft)]"
                    : "cursor-pointer bg-[#0a0b10]/85 shadow-[0_22px_55px_rgba(0,0,0,0.75)]"
                )}
              >
                {/* Larger Cover Artwork */}
                <div className="relative h-56 w-full overflow-hidden bg-black sm:h-64">
                  <img
                    src={item.image || "/images/cert-cyber-ai.jpg"}
                    alt={item.title}
                    draggable={false}
                    className={cn(
                      "h-full w-full object-cover transition-transform duration-700",
                      isCenter ? "scale-100" : "scale-105 opacity-80"
                    )}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1017] via-black/25 to-transparent" />
                  <div className="absolute left-5 right-5 top-4 flex items-center justify-between gap-2">
                    {item.highlight && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--accent)] backdrop-blur-md">
                        <Award className="h-3.5 w-3.5" />
                        {item.highlight}
                      </span>
                    )}
                    <span className="rounded-full bg-black/70 px-3 py-1.5 font-mono text-xs text-zinc-200 backdrop-blur-md">
                      {item.date}
                    </span>
                  </div>
                </div>

                {/* Spacious Body */}
                <div className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
                  <h3
                    className="text-2xl font-bold leading-snug text-zinc-50 sm:text-[1.65rem]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <p className="text-sm font-semibold text-[var(--accent)] sm:text-base">
                      {item.subtitle}
                    </p>
                  )}
                  {item.description && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-zinc-300 sm:text-[0.96rem]">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span className="truncate max-w-[230px]">{item.location}</span>
                    </span>

                    {item.href && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="btn-primary px-5 py-2.5 text-xs"
                      >
                        See Credentials <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Minimal Curve Pagination Dots (No Arrow Buttons) */}
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-2.5" role="tablist" aria-label="Select credential slide">
          {items.map((item, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={item.id ?? item.title}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Show ${item.title}`}
                onClick={() => step(idx - active)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  isSelected
                    ? "w-10 bg-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]"
                    : "w-2.5 bg-white/25 hover:bg-white/45"
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CurvedCarousel;
