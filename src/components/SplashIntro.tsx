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
    </div>
  );
}
