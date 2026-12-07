"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface Speaker {
  name: string;
  role: string;
  /** Image URL. Square / portrait crops look best. */
  src: string;
  /** Optional link opened when clicking the card. */
  href?: string;
}

export interface ScrollPortraitWallProps {
  /** Big sticky title rendered with `mix-blend-exclusion`. */
  title?: React.ReactNode;
  /** Small line under the title. */
  date?: React.ReactNode;
  /** Scroll hint that fades out as the wall comes into view. */
  hint?: React.ReactNode;
  /** Items to scatter across the wall. */
  speakers?: Speaker[];
  /** Columns on large screens (auto-reduced to 3 on `sm` and 2 on mobile). */
  columns?: number;
  /** Show the name / role caption under each portrait. Default `true`. */
  showCaptions?: boolean;
  className?: string;
}

function buildLayout(count: number, cols: number): number[][] {
  const rows: number[][] = [];
  let i = 0;
  let r = 0;
  while (i < count) {
    const row = new Array<number>(cols).fill(-1);
    const a = (r * 2 + (r % 2)) % cols;
    row[a] = i++;
    if (r % 3 === 0 && i < count) {
      let b = (a + 2) % cols;
      if (b === a) b = (a + 1) % cols;
      row[b] = i++;
    }
    rows.push(row);
    r++;
  }
  return rows;
}

function useResponsiveColumns(desired: number): number {
  const [cols, setCols] = React.useState(desired);

  React.useEffect(() => {
    const sm = window.matchMedia("(min-width: 640px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      if (lg.matches) setCols(desired);
      else if (sm.matches) setCols(Math.min(desired, 3));
      else setCols(Math.min(desired, 2));
    };
    update();
    sm.addEventListener("change", update);
    lg.addEventListener("change", update);
    return () => {
      sm.removeEventListener("change", update);
      lg.removeEventListener("change", update);
    };
  }, [desired]);

  return cols;
}

const DEMO_SPEAKERS: Speaker[] = [
  {
    name: "Thoothukudi Cyber Hackathon",
    role: "Best Prototype • 2025",
    src: "/images/cert-cyber-ai.jpg",
  },
  {
    name: "TN-Skills Cyber Security",
    role: "Level-2 Qualifier • 2024",
    src: "/images/cert-cyber-ai.jpg",
  },
  {
    name: "Smart India Hackathon Hardware",
    role: "National Finalist • 2023",
    src: "/images/cert-ml-hardware.jpg",
  },
  {
    name: "Smart India Hackathon Software",
    role: "Bulk Mail Service • 2022",
    src: "/images/cert-ml-hardware.jpg",
  },
];

export function ScrollPortraitWall({
  title = "Certificates & Honors",
  date = "2022 — 2025",
  hint = "scroll down to reveal",
  speakers = DEMO_SPEAKERS,
  columns = 4,
  showCaptions = true,
  className,
}: ScrollPortraitWallProps) {
  const root = React.useRef<HTMLElement | null>(null);
  const hintRef = React.useRef<HTMLDivElement | null>(null);
  const cols = useResponsiveColumns(Math.max(1, columns));
  const layout = React.useMemo(
    () => buildLayout(speakers.length, cols),
    [speakers.length, cols]
  );

  // Keep GSAP ScrollTrigger synced when preceding sections (e.g. GlyphPortal) expand document height
  React.useEffect(() => {
    let rafId = 0;
    const scheduleRefresh = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleRefresh)
        : null;
    if (ro) {
      ro.observe(document.body);
      if (root.current) ro.observe(root.current);
    }

    const t1 = window.setTimeout(scheduleRefresh, 120);
    const t2 = window.setTimeout(scheduleRefresh, 500);
    window.addEventListener("load", scheduleRefresh);
    document.fonts?.ready?.then(scheduleRefresh);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", scheduleRefresh);
      ro?.disconnect();
    };
  }, [cols, speakers.length]);

  useGSAP(
    () => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const cells = gsap.utils.toArray<HTMLElement>(".spw-cell");
      const items = gsap.utils.toArray<HTMLElement>(".spw-item");

      if (reduce) {
        gsap.set(items, { scale: 1, autoAlpha: 1 });
        return;
      }

      if (hintRef.current) {
        gsap.fromTo(
          hintRef.current,
          { autoAlpha: 1, y: 0 },
          {
            autoAlpha: 0,
            y: -16,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 65%",
              end: "top 15%",
              scrub: 0.25,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      cells.forEach((cell) => {
        const el = cell.querySelector<HTMLElement>(".spw-item");
        if (!el) return;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: cell,
              start: "top 96%",
              end: "bottom 4%",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            el,
            { scale: 0.12, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, ease: "power2.out", duration: 0.38 }
          )
          .to(el, { scale: 1, autoAlpha: 1, duration: 0.24 })
          .to(el, { scale: 0.12, autoAlpha: 0, ease: "power2.in", duration: 0.38 });
      });

      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [cols, speakers.length], revertOnUpdate: true }
  );

  return (
    <section
      ref={root}
      aria-label={typeof title === "string" ? title : "Certificates and Honors"}
      className={cn(
        "relative w-full overflow-x-clip bg-[var(--bg-void)] py-16 text-[var(--text-primary)]",
        className
      )}
    >
      {/* Scroll hint */}
      {hint ? (
        <div
          ref={hintRef}
          className="pointer-events-none absolute left-1/2 top-[8vh] z-10 grid -translate-x-1/2 justify-items-center gap-4 text-center"
        >
          <span className="relative max-w-[16ch] font-mono text-xs font-bold uppercase leading-tight tracking-widest text-[#0b0b0e] after:mt-3 after:block after:mx-auto after:h-12 after:w-px after:bg-gradient-to-b after:from-[#0b0b0e]/60 after:to-transparent after:content-['']">
            {hint}
          </span>
        </div>
      ) : null}

      {/* Sticky centred black title over the warm peach wall */}
      <div className="pointer-events-none sticky top-1/2 z-20 -translate-y-1/2 px-4 text-center text-[#0b0b0e]">
        <h2
          className="text-4xl font-extrabold tracking-tighter text-[#0b0b0e] drop-shadow-[0_4px_24px_rgba(251,228,210,0.95)] sm:text-6xl md:text-7xl lg:text-8xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h2>
        {date && (
          <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#221c18] drop-shadow-[0_2px_12px_rgba(251,228,210,0.95)] sm:text-sm">
            {date}
          </p>
        )}
      </div>

      {/* Scattered GSAP ScrollTrigger portrait grid */}
      <div className="relative z-0 mb-[16vh] mt-[16vh] flex flex-col gap-10 px-4 sm:gap-12 sm:px-8">
        {layout.map((row, ri) => (
          <div key={ri} className="flex w-full gap-4 sm:gap-6">
            {row.map((idx, ci) => {
              if (idx === -1) {
                return <div key={ci} className="aspect-square flex-1" />;
              }

              const s = speakers[idx];
              const origin = ci < cols / 2 ? "right bottom" : "left bottom";

              const cardInner = (
                <>
                  <img
                    src={s.src}
                    alt={s.name}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full rounded-xl object-cover shadow-[0_18px_40px_rgba(120,68,38,0.18)] transition-transform duration-500 ease-in-out hover:scale-95"
                  />
                  {showCaptions && (
                    <div className="absolute -bottom-2 left-0 flex w-full translate-y-full justify-between gap-2 font-mono text-[10px] font-semibold uppercase leading-tight text-[#4f3f36] sm:text-xs">
                      <span className="truncate text-[#0b0b0e]">{s.name}</span>
                      <span className="shrink-0 text-[#0b0b0e]/75">
                        ({s.role})
                      </span>
                    </div>
                  )}
                </>
              );

              return (
                <div key={ci} className="spw-cell aspect-square flex-1">
                  <div
                    className="spw-item relative h-full w-full will-change-transform"
                    style={{ transformOrigin: origin }}
                  >
                    {s.href ? (
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        className="block h-full w-full"
                        title={`Open credential: ${s.name}`}
                      >
                        {cardInner}
                      </a>
                    ) : (
                      cardInner
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

export default ScrollPortraitWall;
