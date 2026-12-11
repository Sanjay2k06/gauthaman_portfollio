import { useEffect, useRef, useState } from "react";

const VIDEO_SRC = "/videos/hero-reveal.mp4";
const SPLASH_END_SECONDS = 3.98;
const SAFETY_TIMEOUT_MS = 4800;

export interface SplashIntroProps {
  onComplete: () => void;
}

/**
 * Pure 0.0s -> 3.8s video-only Splash Screen (strictly zero text/wording).
 * Locks scrolling until 3.8s completes, then seamlessly hands off to Hero (at 3.9s).
 */
export default function SplashIntro({ onComplete }: SplashIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const [exiting, setExiting] = useState(false);
  const [sealBox, setSealBox] = useState({ left: 0, top: 0, size: 64 });

  useEffect(() => {
    const updateSeal = () => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const scale = Math.max(vw / 1280, vh / 720);
      const drawW = 1280 * scale;
      const drawH = 720 * scale;
      const dx = (vw - drawW) * 0.5;
      const dy = (vh - drawH) * 0.15;
      setSealBox({
        left: dx + drawW * 0.906,
        top: dy + drawH * 0.833,
        size: Math.max(52, Math.round(drawW * 0.056)),
      });
    };
    updateSeal();
    window.addEventListener("resize", updateSeal);
    return () => window.removeEventListener("resize", updateSeal);
  }, []);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setExiting(true);

      window.setTimeout(() => {
        document.documentElement.setAttribute("data-splash", "done");
        document.body.style.overflow = "";
        window.scrollTo({ top: 0, behavior: "auto" });
        onComplete();
      }, 360);
    };

    document.documentElement.setAttribute("data-splash", "active");
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeys = (e: KeyboardEvent) => {
      if (
        ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "End", "Home"].includes(
          e.key
        )
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventKeys);

    const videoEl = videoRef.current;
    let rafId = 0;

    if (videoEl) {
      videoEl.currentTime = 0;
      videoEl.muted = true;
      const p = videoEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }

      const monitor = () => {
        if (completedRef.current) return;
        if (videoEl.currentTime >= SPLASH_END_SECONDS) {
          videoEl.pause();
          finish();
          return;
        }
        rafId = requestAnimationFrame(monitor);
      };
      rafId = requestAnimationFrame(monitor);
    }

    const fallbackTimer = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", preventKeys);
      document.body.style.overflow = "";
    };
  }, [onComplete]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "#000000",
        overflow: "hidden",
        opacity: exiting ? 0 : 1,
        transition: "opacity 0.36s ease-out",
        pointerEvents: exiting ? "none" : "auto",
      }}
    >
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 15%",
          display: "block",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${sealBox.left}px`,
          top: `${sealBox.top}px`,
          width: `${sealBox.size * 1.45}px`,
          height: `${sealBox.size * 1.45}px`,
          transform: "translate(-50%, -50%)",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(11,11,14,0.98) 48%, rgba(11,11,14,0.86) 72%, rgba(11,11,14,0) 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: `${sealBox.size}px`,
            height: `${sealBox.size}px`,
            borderRadius: "9999px",
            background: "#0b0b0e",
            border: "1.5px solid rgba(251, 228, 210, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fbe4d2",
            fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
            fontStyle: "italic",
            fontWeight: 900,
            fontSize: `${Math.round(sealBox.size * 0.42)}px`,
            letterSpacing: "0.02em",
          }}
        >
          GS
        </div>
      </div>
    </div>
  );
}
