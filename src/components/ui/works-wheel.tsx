"use client";

import * as React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export interface WorksWheelItem {
  /** Project name. Shown inside the card and beside the front card. */
  title: string;
  /** Short category or year shown above the card title. */
  subtitle?: string;
  /** Inbuilt concise project description rendered inside the card. */
  description?: string;
  /** Tech tags displayed inside the card. */
  tags?: string[];
  /** Cover art. Any src an <img> takes. */
  image: string;
  /** Where the card links/redirects to when clicked. */
  href?: string;
  /** Background color applied smoothly when this card is active. */
  bgColor?: string;
}

export interface WorksWheelProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  items: WorksWheelItem[];
  /** Sits in the middle of the ring. @default "Projects" */
  label?: string;
  /** Label on the card's hover affordance. Omit to drop it. */
  action?: string;
  /** Optional callback when an item becomes active */
  onActiveChange?: (index: number) => void;
}

// Enlarged drum cards + clean non-overlapping elliptical ring + scroll-growth factor
const CARD_H = 0.78;
const CARD_MAX_W = 0.72;
const CARD_RATIO = 1.48;
const STEP = 40;
const DRUM = 1.85;
const LENS = 2.65;
const BOW = 1.55;
const TITLE = 0.072;
const CULL = 1.6;

const WHEEL_UNITS = 320;
const DRAG_UNITS = 280;
const SETTLE = 160;
const EASE = 0.14;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Stage = { w: number; h: number };

const rad = (deg: number) => (deg * Math.PI) / 180;

const bowAt = (drumDeg: number, bow: number) =>
  -bow * (1 - Math.cos(rad(drumDeg)));

function place(
  restX: number,
  restY: number,
  restTilt: number,
  drumDeg: number,
  drumR: number,
  bow: number,
  m: number
) {
  const x = lerp(restX, bowAt(drumDeg, bow), m);
  const y = lerp(restY, 0, m);
  const z = lerp(0, drumR, m);
  const rz = lerp(restTilt, 0, m);
  return (
    `translate3d(${x}px, ${y}px, 0px)` +
    ` rotateZ(${rz}deg)` +
    ` rotateX(${m * drumDeg}deg)` +
    ` translateZ(${z}px)`
  );
}

export function WorksWheel({
  items,
  label = "Projects",
  action,
  onActiveChange,
  className,
  style,
  ...props
}: WorksWheelProps) {
  const navigate = useNavigate();
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const labelRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);

  const turn = React.useRef(0);
  const target = React.useRef(0);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState<Stage>({ w: 0, h: 0 });

  const count = items.length;
  const last = Math.max(count - 1, 0);

  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = React.useMemo(() => {
    const { w, h } = stage;
    const vw = w || 1200;
    const vh = h || 800;

    // Large cards in the 3D drum and even bigger when focused on scroll
    const cardH = Math.min(vh * CARD_H, (vw * CARD_MAX_W) / CARD_RATIO);
    const cardW = cardH * CARD_RATIO;
    const drumR = cardH * DRUM;

    // Exact non-overlapping elliptical ring layout: keeps 6 large upright cards spread edge-to-edge
    const ry = vh * 0.312;
    const rx = vw * 0.335;
    const maxRingCardH = Math.max(120, Math.min(ry * 0.92, vh * 0.91 - 2 * ry));
    const maxRingCardW = Math.max(180, Math.min(vw * 0.255, rx * 0.86));
    const ringScale = clamp(
      Math.min(maxRingCardH / (cardH || 1), maxRingCardW / (cardW || 1)),
      0.34,
      0.85
    );

    return {
      vw,
      cardW,
      cardH,
      rx,
      ry,
      ringScale,
      drumR,
      bow: cardH * BOW,
      depth: cardH * LENS,
      title: cardH * TITLE,
    };
  }, [stage]);

  React.useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);

  React.useEffect(() => {
    if (!stage.h) return;
    let frame = 0;
    const { vw, rx, ry, ringScale, drumR, bow } = metrics;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const gap = target.current - turn.current;
      if (Math.abs(gap) < 0.0005) turn.current = target.current;
      else turn.current += gap * (reduced ? 1 : EASE);

      const t = turn.current;
      const m = clamp(t, 0, 1);
      const pos = Math.max(0, t - 1);

      if (wheelRef.current) {
        const shiftX = vw > 960 ? m * vw * 0.06 : 0;
        wheelRef.current.style.transform = `translate3d(${shiftX}px, 0, ${-m * drumR}px)`;
      }

      for (let i = 0; i < count; i++) {
        const d = i - pos;
        const drumDeg = d * STEP;
        const theta = (i * 2 * Math.PI) / Math.max(1, count);
        const restX = Math.sin(theta) * rx;
        const restY = -Math.cos(theta) * ry;
        const restTilt = Math.sin(theta) * Math.cos(theta) * 14;

        const card = cardRefs.current[i];
        if (card) {
          card.style.transform = place(
            restX,
            restY,
            restTilt,
            drumDeg,
            drumR,
            bow,
            m
          );
          card.style.opacity = m > 0.5 && Math.abs(d) > CULL ? "0" : "1";
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
        }
        const face = card?.firstElementChild as HTMLElement | null;
        if (face) {
          const focusBoost = 1 + m * 0.12 * Math.max(0, 1 - Math.abs(d));
          face.style.transform = `scale(${lerp(ringScale, 1, m) * focusBoost})`;
        }
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
      if (titleRef.current) titleRef.current.style.opacity = String(m);
      const near = clamp(Math.round(pos), 0, last);
      setActive((prev) => (prev === near ? prev : near));
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [metrics, stage.h, count, last, reduced]);

  const to = React.useCallback(
    (next: number) => {
      target.current = clamp(next, 0, last + 1);
    },
    [last]
  );

  const drag = React.useRef<number | null>(null);
  const dragDistance = React.useRef(0);
  const settling = React.useRef(0);
  const lastDir = React.useRef(1);

  const settleTarget = React.useCallback(
    (dir: number) => {
      const cur = target.current;
      if (dir > 0 && cur > 0.03 && cur < 1) {
        to(1);
      } else if (dir < 0 && cur < 0.97) {
        to(0);
      } else {
        to(Math.round(cur));
      }
    },
    [to]
  );

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (event: WheelEvent) => {
      const dir = event.deltaY >= 0 ? 1 : -1;
      lastDir.current = dir;
      const step = event.deltaY / WHEEL_UNITS;
      const next = target.current + step;
      if (next >= 0 && next <= last + 1) {
        event.preventDefault();
      }
      to(next);
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(
        () => settleTarget(lastDir.current),
        SETTLE
      );
    };

    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0].clientY;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0].clientY;
      const dy = touchY - y;
      touchY = y;
      if (Math.abs(dy) < 1) return;
      lastDir.current = dy >= 0 ? 1 : -1;
      event.preventDefault();
      to(target.current + dy / DRAG_UNITS);
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(
        () => settleTarget(lastDir.current),
        SETTLE
      );
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      window.clearTimeout(settling.current);
    };
  }, [to, settleTarget, last]);

  const handleCardClick = (
    event: React.MouseEvent,
    item: WorksWheelItem,
    index: number
  ) => {
    if (dragDistance.current > 8) {
      event.preventDefault();
      return;
    }
    if (!item.href) {
      event.preventDefault();
      to(index + 1);
      return;
    }
    if (item.href.startsWith("http")) {
      return;
    }
    event.preventDefault();
    navigate(item.href);
  };

  const activeBgColor = items[active]?.bgColor;

  return (
    <section
      aria-label={label}
      className={cn(
        "text-foreground relative h-full min-h-[32rem] w-full overflow-hidden select-none transition-colors duration-700 ease-out",
        !activeBgColor && "bg-background",
        className
      )}
      style={{
        ...(activeBgColor ? { backgroundColor: activeBgColor } : {}),
        ...style,
      }}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`works-wheel-${active}`}
        className="focus-visible:outline-foreground absolute inset-0 cursor-grab touch-pan-x outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 active:cursor-grabbing"
        style={{ perspective: `${metrics.depth}px` }}
        onPointerDown={(event) => {
          drag.current = event.clientY;
          dragDistance.current = 0;
        }}
        onPointerMove={(event) => {
          if (drag.current === null) return;
          const dy = drag.current - event.clientY;
          dragDistance.current += Math.abs(dy);
          to(target.current + dy / DRAG_UNITS);
          drag.current = event.clientY;
        }}
        onPointerUp={() => {
          drag.current = null;
          if (target.current > 1) to(Math.round(target.current));
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") to(Math.round(target.current) + 1);
          else if (event.key === "ArrowUp") to(Math.round(target.current) - 1);
          else if (event.key === "Enter") {
            const current = items[active];
            if (current?.href) {
              if (current.href.startsWith("http")) {
                window.open(current.href, "_blank", "noopener,noreferrer");
              } else {
                navigate(current.href);
              }
            }
          } else return;
          event.preventDefault();
        }}
      >
        <div
          ref={wheelRef}
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
        >
          {items.map((item, i) => {
            const Tag = (item.href ? "a" : "div") as "a";
            const isExternal = Boolean(item.href?.startsWith("http"));
            return (
              <React.Fragment key={item.title}>
                <Tag
                  id={`works-wheel-${i}`}
                  role="option"
                  aria-selected={i === active}
                  href={item.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  onClick={(e) => handleCardClick(e, item, i)}
                  ref={(node: HTMLElement | null) => {
                    cardRefs.current[i] = node;
                  }}
                  className="group absolute cursor-pointer [backface-visibility:hidden]"
                  style={{
                    width: metrics.cardW,
                    height: metrics.cardH,
                    marginLeft: -metrics.cardW / 2,
                    marginTop: -metrics.cardH / 2,
                  }}
                >
                  <span className="relative block size-full overflow-hidden rounded-xl bg-[#fbe4d2] shadow-[0_24px_60px_rgba(120,68,38,0.22)]">
                    <img
                      src={item.image}
                      alt={item.title}
                      draggable={false}
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#fbe4d2] via-[#fbe4d2]/85 to-transparent"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4 sm:p-6">
                      {item.subtitle && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#4f3f36] sm:text-xs">
                          {item.subtitle}
                        </span>
                      )}
                      <span
                        className="text-base font-bold leading-tight text-[#0b0b0e] sm:text-xl md:text-2xl"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.title}
                      </span>
                      {item.description && (
                        <span className="line-clamp-2 text-xs leading-relaxed text-[#221c18] sm:text-sm">
                          {item.description}
                        </span>
                      )}
                      {item.tags && item.tags.length > 0 && (
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-[#0b0b0e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#fbe4d2]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </span>
                      )}
                    </span>

                    {action && item.href ? (
                      <span className="pointer-events-none absolute right-4 top-4 flex translate-y-1 items-center gap-1 rounded-full bg-[#0b0b0e] px-3 py-1 text-[0.72rem] font-semibold text-[#fbe4d2] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                        <svg
                          viewBox="0 0 12 12"
                          className="size-2.5"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 9 9 3M4 3h5v5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {action}
                      </span>
                    ) : null}
                  </span>
                </Tag>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div
        ref={labelRef}
        className="pointer-events-none absolute inset-0 grid place-items-center font-bold tracking-tight"
        style={{ fontSize: metrics.title, fontFamily: "var(--font-display)" }}
      >
        {label}
      </div>
      <div
        ref={titleRef}
        className="pointer-events-none absolute top-1/2 left-[3%] max-w-[18%] -translate-y-1/2 font-bold leading-[1.05] tracking-tight opacity-0 max-lg:hidden"
        style={{
          fontSize: metrics.title,
          fontFamily: "var(--font-display)",
          color: "var(--accent)",
        }}
      >
        {items[active]?.title}
      </div>
    </section>
  );
}

export default WorksWheel;
