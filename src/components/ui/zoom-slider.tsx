"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ZoomSlideItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  items: string[];
  icon?: React.ReactNode;
}

export interface ZoomSliderProps {
  slides: ZoomSlideItem[];
  className?: string;
  initialIndex?: number;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function ZoomSlider({
  slides,
  className,
  initialIndex = 0,
}: ZoomSliderProps) {
  const count = slides.length;
  const maxIndex = Math.max(0, count - 1);

  const [targetPos, setTargetPos] = React.useState(() =>
    clamp(initialIndex, 0, maxIndex)
  );
  const [smoothPos, setSmoothPos] = React.useState(() =>
    clamp(initialIndex, 0, maxIndex)
  );
  const smoothRef = React.useRef(smoothPos);
  const targetRef = React.useRef(targetPos);
  const dragStartRef = React.useRef<{ x: number; startPos: number } | null>(null);
  const movedRef = React.useRef(false);

  targetRef.current = targetPos;

  // Smooth spring/lerp RAF loop for fluid continuous zoom & slide motion
  React.useEffect(() => {
    let raf = 0;
    const step = () => {
      const diff = targetRef.current - smoothRef.current;
      if (Math.abs(diff) > 0.001) {
        smoothRef.current += diff * 0.14;
        setSmoothPos(smoothRef.current);
      } else if (smoothRef.current !== targetRef.current) {
        smoothRef.current = targetRef.current;
        setSmoothPos(smoothRef.current);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeIndex = clamp(Math.round(targetPos), 0, maxIndex);

  const snapTo = React.useCallback(
    (index: number) => {
      setTargetPos(clamp(index, 0, maxIndex));
    },
    [maxIndex]
  );

  return (
    <section
      aria-label="Skills Zoom Slider"
      className={cn("relative w-full select-none", className)}
    >
      {/* 3D Perspective Zoom Stage */}
      <div
        className="relative h-[410px] w-full overflow-hidden rounded-3xl border border-black/15 bg-gradient-to-br from-[#fff5ed]/90 via-[#fbe4d2]/85 to-[#f5d0b5]/85 shadow-[0_24px_60px_rgba(120,68,38,0.14)] backdrop-blur-xl sm:h-[430px]"
        style={{ perspective: "1300px" }}
        onPointerDown={(e) => {
          dragStartRef.current = { x: e.clientX, startPos: targetRef.current };
          movedRef.current = false;
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current) return;
          const dx = e.clientX - dragStartRef.current.x;
          if (Math.abs(dx) > 6) movedRef.current = true;
          const next = clamp(
            dragStartRef.current.startPos - dx / 260,
            0,
            maxIndex
          );
          setTargetPos(next);
        }}
        onPointerUp={() => {
          if (!dragStartRef.current) return;
          dragStartRef.current = null;
          setTargetPos((prev) => clamp(Math.round(prev), 0, maxIndex));
        }}
        onPointerCancel={() => {
          dragStartRef.current = null;
        }}
      >
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {slides.map((slide, idx) => {
            const d = idx - smoothPos;
            const absD = Math.abs(d);
            // Smooth zoom falloff: active = 1.06, neighbors shrink cleanly in depth
            const scale = clamp(1.06 - absD * 0.24, 0.56, 1.06);
            const opacity = clamp(1 - absD * 0.34, 0, 1);
            const translateX = d * 320;
            const translateZ = -absD * 140;
            const rotateY = clamp(-d * 14, -32, 32);
            const isCenter = Math.round(smoothPos) === idx;

            if (absD > 2.8) return null;

            return (
              <article
                key={slide.id}
                onClick={() => {
                  if (!movedRef.current) snapTo(idx);
                }}
                className={cn(
                  "absolute flex w-[min(86vw,440px)] cursor-pointer flex-col justify-between rounded-2xl border p-6 transition-shadow duration-300 sm:p-7",
                  isCenter
                    ? "border-black/30 bg-[#fff9f4] shadow-[0_28px_65px_rgba(11,11,14,0.2)]"
                    : "border-black/15 bg-[#fff5ed]/85 shadow-[0_14px_35px_rgba(120,68,38,0.12)]"
                )}
                style={{
                  minHeight: 300,
                  zIndex: Math.round(50 - absD * 10),
                  opacity,
                  transformStyle: "preserve-3d",
                  transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  pointerEvents: opacity > 0.15 ? "auto" : "none",
                }}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#0b0b0e] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#fbe4d2]">
                      {slide.icon}
                      <span>
                        {String(idx + 1).padStart(2, "0")} /{" "}
                        {String(count).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#4f3f36]">
                      {slide.items.length} Skills
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold tracking-tight text-[#0b0b0e] sm:text-3xl">
                    {slide.title}
                  </h3>
                  {slide.subtitle && (
                    <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#4f3f36]">
                      {slide.subtitle}
                    </p>
                  )}
                  {slide.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#221c18]">
                      {slide.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {slide.items.map((skill) => (
                    <span
                      key={skill}
                      className={cn(
                        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                        isCenter
                          ? "border-black/25 bg-[#f5d0b5] text-[#0b0b0e]"
                          : "border-black/15 bg-black/5 text-[#221c18]"
                      )}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Continuous Zoom Slider Scrubber & Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/15 bg-[#fff5ed]/80 px-5 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal size={16} className="text-[#0b0b0e]" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#0b0b0e]">
            Zoom Slider
          </span>
          <span className="rounded-full bg-[#0b0b0e] px-2.5 py-0.5 text-[11px] font-bold text-[#fbe4d2]">
            {slides[activeIndex]?.title}
          </span>
        </div>

        <div className="flex min-w-[200px] flex-1 items-center gap-3 px-1">
          <button
            type="button"
            onClick={() => snapTo(activeIndex - 1)}
            disabled={activeIndex <= 0}
            aria-label="Previous skill category"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/20 bg-[#fbe4d2] text-[#0b0b0e] transition hover:bg-[#0b0b0e] hover:text-[#fbe4d2] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft size={16} />
          </button>

          <input
            type="range"
            min={0}
            max={maxIndex}
            step={0.01}
            value={targetPos}
            aria-label="Zoom slider scrub across skill categories"
            onChange={(e) => setTargetPos(parseFloat(e.target.value))}
            onPointerUp={() => setTargetPos(clamp(Math.round(targetRef.current), 0, maxIndex))}
            onTouchEnd={() => setTargetPos(clamp(Math.round(targetRef.current), 0, maxIndex))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-black/15 accent-[#0b0b0e]"
          />

          <button
            type="button"
            onClick={() => snapTo(activeIndex + 1)}
            disabled={activeIndex >= maxIndex}
            aria-label="Next skill category"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/20 bg-[#fbe4d2] text-[#0b0b0e] transition hover:bg-[#0b0b0e] hover:text-[#fbe4d2] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Category dot selectors */}
        <div className="flex flex-wrap items-center gap-1.5">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => snapTo(idx)}
              title={slide.title}
              aria-label={`Jump to ${slide.title}`}
              className={cn(
                "h-2.5 cursor-pointer rounded-full transition-all duration-300",
                idx === activeIndex
                  ? "w-7 bg-[#0b0b0e]"
                  : "w-2.5 bg-black/20 hover:bg-black/45"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ZoomSlider;
