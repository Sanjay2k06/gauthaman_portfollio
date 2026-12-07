"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useTransform, useSpring, useMotionValue } from "framer-motion";
import { ArrowRight, ExternalLink } from "lucide-react";

export type AnimationPhase = "scatter" | "line" | "circle" | "bottom-strip";

export interface MorphCertificateItem {
  id?: string;
  title: string;
  award: string;
  date: string;
  highlight: string;
  image: string;
  credentialUrl?: string;
}

export interface ScrollMorphHeroProps {
  items?: MorphCertificateItem[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  ctaLabel?: string;
  ctaTo?: string;
}

interface FlipCardProps {
  item: MorphCertificateItem;
  index: number;
  cardWidth: number;
  cardHeight: number;
  target: { x: number; y: number; rotation: number; scale: number; opacity: number };
}

function FlipCard({ item, index, cardWidth, cardHeight, target }: FlipCardProps) {
  return (
    <motion.div
      animate={{
        x: target.x,
        y: target.y,
        rotate: target.rotation,
        scale: target.scale,
        opacity: target.opacity,
      }}
      transition={{
        type: "spring",
        stiffness: 42,
        damping: 15,
      }}
      style={{
        position: "absolute",
        width: cardWidth,
        height: cardHeight,
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      className="cursor-pointer group"
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ rotateY: 180 }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 h-full w-full overflow-hidden rounded-2xl border border-black/15 bg-[#fff5ed] shadow-[0_22px_50px_rgba(120,68,38,0.22)]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <img
            src={item.image}
            alt={item.title || `certificate-${index}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-colors group-hover:bg-black/15" />
          <div className="absolute inset-x-3 bottom-3">
            <span className="block truncate font-mono text-[10px] font-bold uppercase tracking-wider text-[#f5d0b5]">
              {item.highlight}
            </span>
            <span className="mt-0.5 block truncate text-xs font-bold italic text-[#fbe4d2]">
              {item.title}
            </span>
          </div>
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#d95d39]/45 bg-[#0b0b0e] p-4 text-center shadow-2xl"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#d95d39]">
            {item.date}
          </p>
          <p className="mt-2 line-clamp-3 text-sm font-bold italic leading-snug text-[#fbe4d2]">
            {item.title}
          </p>
          <p className="mt-1 line-clamp-2 text-[11px] text-[#f5d0b5]/80">
            {item.award}
          </p>
          {item.credentialUrl && (
            <a
              href={item.credentialUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#fbe4d2] px-3 py-1 font-mono text-[10px] font-bold text-[#0b0b0e]"
            >
              Verify <ExternalLink size={10} />
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

const TOTAL_IMAGES = 14;
const MAX_SCROLL = 2600;

const DEFAULT_FALLBACK_ITEMS: MorphCertificateItem[] = [
  {
    title: "Thoothukudi Cyber Hackathon",
    award: "Best Prototype Award",
    date: "Apr 2025",
    highlight: "Winner",
    image: "/images/cert-cyber-ai.jpg",
  },
  {
    title: "TN-Skills Cyber Security",
    award: "Level-2 District Qualifier",
    date: "Feb 2024",
    highlight: "Level-2",
    image: "/images/cert-cyber-ai.jpg",
  },
  {
    title: "Smart India Hackathon Hardware",
    award: "National Finalist ML",
    date: "Dec 2023",
    highlight: "Finalist",
    image: "/images/cert-ml-hardware.jpg",
  },
  {
    title: "Smart India Hackathon Software",
    award: "Bulk Mail Service",
    date: "Aug 2022",
    highlight: "SIH 2022",
    image: "/images/cert-ml-hardware.jpg",
  },
];

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

export default function IntroAnimation({
  items,
  title = "Achievements & Honors.",
  subtitle = "Hover any card to inspect honors and verify official credentials.",
  eyebrow = "What I Have Achieved",
  ctaLabel = "View All Credentials",
  ctaTo = "/certificates",
}: ScrollMorphHeroProps) {
  const sourceItems = items && items.length > 0 ? items : DEFAULT_FALLBACK_ITEMS;

  const cards = useMemo(() => {
    return Array.from({ length: TOTAL_IMAGES }, (_, i) => {
      return sourceItems[i % sourceItems.length];
    });
  }, [sourceItems]);

  const [introPhase, setIntroPhase] = useState<AnimationPhase>("scatter");
  const [containerSize, setContainerSize] = useState({ width: 1280, height: 800 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setContainerSize({
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    };
    update();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const virtualScroll = useMotionValue(0);
  const scrollRef = useRef(0);
  const unlockedRef = useRef(false);
  const [lockedUI, setLockedUI] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSplashActive = () =>
      document.documentElement.getAttribute("data-splash") === "active";

    const syncOverflow = () => {
      if (!isSplashActive() && !unlockedRef.current && window.scrollY <= 8) {
        document.body.style.overflow = "hidden";
      } else if (unlockedRef.current) {
        document.body.style.overflow = "";
      }
    };

    const advanceMorph = (rawDelta: number) => {
      const capped = Math.max(-140, Math.min(140, rawDelta));
      const next = Math.min(Math.max(scrollRef.current + capped, 0), MAX_SCROLL);
      scrollRef.current = next;
      virtualScroll.set(next);

      if (next >= MAX_SCROLL - 2) {
        unlockedRef.current = true;
        setLockedUI(false);
        document.body.style.overflow = "";
      } else {
        unlockedRef.current = false;
        setLockedUI(true);
        syncOverflow();
      }
    };

    const shouldInterceptDown = () =>
      !isSplashActive() && !unlockedRef.current && window.scrollY <= 12;

    const shouldInterceptUp = () =>
      !isSplashActive() && window.scrollY <= 4 && scrollRef.current > 0;

    const handleWheel = (e: WheelEvent) => {
      if (isSplashActive()) return;
      if (e.deltaY > 0 && shouldInterceptDown()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.scrollTo(0, 0);
        advanceMorph(e.deltaY);
      } else if (e.deltaY < 0 && shouldInterceptUp()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.scrollTo(0, 0);
        advanceMorph(e.deltaY);
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (isSplashActive()) return;
      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY - touchY;
      touchStartY = touchY;

      if (deltaY > 0 && shouldInterceptDown()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.scrollTo(0, 0);
        advanceMorph(deltaY * 1.6);
      } else if (deltaY < 0 && shouldInterceptUp()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.scrollTo(0, 0);
        advanceMorph(deltaY * 1.6);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSplashActive()) return;
      const downKeys = ["ArrowDown", "PageDown", " ", "End"];
      const upKeys = ["ArrowUp", "PageUp", "Home"];
      if (downKeys.includes(e.key) && shouldInterceptDown()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        advanceMorph(140);
      } else if (upKeys.includes(e.key) && shouldInterceptUp()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        advanceMorph(-140);
      }
    };

    const handleWindowScroll = () => {
      if (isSplashActive()) return;
      if (!unlockedRef.current && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    };

    const splashObserver = new MutationObserver(syncOverflow);
    splashObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-splash"],
    });
    syncOverflow();

    window.addEventListener("wheel", handleWheel, { capture: true, passive: false });
    window.addEventListener("touchstart", handleTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", handleTouchMove, { capture: true, passive: false });
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("scroll", handleWindowScroll, { passive: true });

    return () => {
      splashObserver.disconnect();
      window.removeEventListener("wheel", handleWheel, { capture: true });
      window.removeEventListener("touchstart", handleTouchStart, { capture: true });
      window.removeEventListener("touchmove", handleTouchMove, { capture: true });
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("scroll", handleWindowScroll);
      document.body.style.overflow = "";
    };
  }, [virtualScroll]);

  const morphProgress = useTransform(virtualScroll, [0, 600], [0, 1]);
  const smoothMorph = useSpring(morphProgress, { stiffness: 45, damping: 20 });

  const scrollRotate = useTransform(virtualScroll, [600, MAX_SCROLL], [0, 360]);
  const smoothScrollRotate = useSpring(scrollRotate, { stiffness: 45, damping: 20 });

  const mouseX = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 30, damping: 20 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const normalizedX = (relativeX / rect.width) * 2 - 1;
      mouseX.set(normalizedX * 110);
    };
    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX]);

  useEffect(() => {
    const timer1 = setTimeout(() => setIntroPhase("line"), 450);
    const timer2 = setTimeout(() => setIntroPhase("circle"), 1900);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const scatterPositions = useMemo(() => {
    return Array.from({ length: TOTAL_IMAGES }, (_, i) => {
      const seedA = Math.sin(i * 12.9898) * 43758.5453;
      const seedB = Math.cos(i * 78.233) * 19341.123;
      const randA = seedA - Math.floor(seedA);
      const randB = seedB - Math.floor(seedB);
      return {
        x: (randA - 0.5) * 1600,
        y: (randB - 0.5) * 900,
        rotation: (randA - 0.5) * 160,
        scale: 0.6,
        opacity: 0,
      };
    });
  }, []);

  const [morphValue, setMorphValue] = useState(0);
  const [rotateValue, setRotateValue] = useState(0);
  const [parallaxValue, setParallaxValue] = useState(0);

  useEffect(() => {
    const unsubscribeMorph = smoothMorph.on("change", setMorphValue);
    const unsubscribeRotate = smoothScrollRotate.on("change", setRotateValue);
    const unsubscribeParallax = smoothMouseX.on("change", setParallaxValue);
    return () => {
      unsubscribeMorph();
      unsubscribeRotate();
      unsubscribeParallax();
    };
  }, [smoothMorph, smoothScrollRotate, smoothMouseX]);

  const contentOpacity = useTransform(smoothMorph, [0.75, 1], [0, 1]);
  const contentY = useTransform(smoothMorph, [0.75, 1], [20, 0]);

  // Larger responsive card size spanning full width with no empty left/right gap
  const isMobile = containerSize.width < 768;
  const cardWidth = isMobile
    ? Math.max(108, containerSize.width * 0.24)
    : Math.max(150, Math.min(220, containerSize.width * 0.145));
  const cardHeight = Math.round(cardWidth * 1.36);

  return (
    <div
      ref={containerRef}
      style={{ touchAction: lockedUI ? "none" : "pan-y" }}
      className="relative h-[100dvh] min-h-[100svh] w-full overflow-hidden bg-[var(--bg-void)] text-[var(--text-primary)]"
    >
      <div className="flex h-full w-full flex-col items-center justify-center perspective-[1000px]">
        {/* Intro Center Prompt */}
        <div className="pointer-events-none absolute top-1/2 z-0 flex -translate-y-1/2 flex-col items-center justify-center px-4 text-center">
          <span className="eyebrow mb-3" style={{ opacity: Math.max(0, 1 - morphValue * 2) }}>
            {eyebrow}
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={
              introPhase === "circle" && morphValue < 0.5
                ? { opacity: 1 - morphValue * 2, y: 0, filter: "blur(0px)" }
                : { opacity: 0, filter: "blur(10px)" }
            }
            transition={{ duration: 0.9 }}
            className="text-3xl font-extrabold italic tracking-tight text-[#0b0b0e] md:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {title}
          </motion.h1>
        </div>

        {/* Arc Active Header Content */}
        <motion.div
          style={{ opacity: contentOpacity, y: contentY }}
          className="pointer-events-none absolute top-[10%] z-20 flex flex-col items-center justify-center px-4 text-center"
        >
          <span className="eyebrow mb-2">{eyebrow}</span>
          <h2
            className="mb-3 text-3xl font-extrabold italic tracking-tight text-[#0b0b0e] md:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#221c18] md:text-base">
            {subtitle}
          </p>
          {ctaTo && ctaLabel && (
            <Link
              to={ctaTo}
              className="btn-ghost pointer-events-auto mt-5 text-xs uppercase tracking-wider"
            >
              {ctaLabel} <ArrowRight size={14} />
            </Link>
          )}
        </motion.div>

        {/* Full-Width Morphing Card Field */}
        <div className="relative flex h-full w-full items-center justify-center">
          {cards.map((item, i) => {
            let target = { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 };

            if (introPhase === "scatter") {
              target = scatterPositions[i];
            } else if (introPhase === "line") {
              const spanWidth = Math.max(containerSize.width * 0.92, TOTAL_IMAGES * (cardWidth * 0.72));
              const lineSpacing = spanWidth / TOTAL_IMAGES;
              const lineX = i * lineSpacing - spanWidth / 2 + lineSpacing / 2;
              target = { x: lineX, y: 0, rotation: 0, scale: 1, opacity: 1 };
            } else {
              // Wide elliptical orbit filling full left-to-right width
              const rx = Math.max(containerSize.width * 0.42, 260);
              const ry = Math.max(containerSize.height * 0.34, 210);
              const circleAngle = (i / TOTAL_IMAGES) * 360;
              const circleRad = (circleAngle * Math.PI) / 180;
              const circlePos = {
                x: Math.cos(circleRad) * rx,
                y: Math.sin(circleRad) * ry,
                rotation: circleAngle + 90,
              };

              // Full-width bottom arc
              const arcRadius = Math.max(containerSize.width * 0.78, containerSize.height * 1.15);
              const arcApexY = containerSize.height * (isMobile ? 0.30 : 0.20);
              const arcCenterY = arcApexY + arcRadius;

              const spreadAngle = isMobile ? 115 : 148;
              const startAngle = -90 - spreadAngle / 2;
              const step = spreadAngle / (TOTAL_IMAGES - 1);

              const scrollProgress = Math.min(Math.max(rotateValue / 360, 0), 1);
              const maxRotation = spreadAngle * 0.75;
              const boundedRotation = -scrollProgress * maxRotation;

              const currentArcAngle = startAngle + i * step + boundedRotation;
              const arcRad = (currentArcAngle * Math.PI) / 180;

              const arcPos = {
                x: Math.cos(arcRad) * arcRadius + parallaxValue,
                y: Math.sin(arcRad) * arcRadius + arcCenterY,
                rotation: currentArcAngle + 90,
                scale: isMobile ? 1.18 : 1.38,
              };

              target = {
                x: lerp(circlePos.x, arcPos.x, morphValue),
                y: lerp(circlePos.y, arcPos.y, morphValue),
                rotation: lerp(circlePos.rotation, arcPos.rotation, morphValue),
                scale: lerp(1, arcPos.scale, morphValue),
                opacity: 1,
              };
            }

            return (
              <FlipCard
                key={i}
                item={item}
                index={i}
                cardWidth={cardWidth}
                cardHeight={cardHeight}
                target={target}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
