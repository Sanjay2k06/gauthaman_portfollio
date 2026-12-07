import { useEffect, useState } from "react";

interface RouteMeta {
  eyebrow: string;
  title: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  "/about": { eyebrow: "01 • Story & Experience", title: "About Me." },
  "/skills": { eyebrow: "02 • Technical Capabilities", title: "Skills & Arsenal." },
  "/achievements": { eyebrow: "03 • Honors & Recognition", title: "Achievements." },
  "/certificates": { eyebrow: "04 • Verified Archive", title: "Certificates." },
  "/projects": { eyebrow: "05 • Engineering Builds", title: "Projects." },
  "/contact": { eyebrow: "06 • Direct Dispatch", title: "Contact." },
};

function getRouteMeta(pathname: string): RouteMeta {
  if (ROUTE_META[pathname]) return ROUTE_META[pathname];
  if (pathname.startsWith("/projects/")) {
    return { eyebrow: "05 • Case Study", title: "Project Build." };
  }
  return { eyebrow: "Portfolio", title: "GAUTHAMAN." };
}

export interface PageSplashProps {
  pathname: string;
  onComplete: () => void;
}

/**
 * Peach & Black italic transition curtain for every non-Home page arrival & navigation.
 * Keeps scrolling locked at top so every destination page opens directly at its Hero section.
 */
export default function PageSplash({ pathname, onComplete }: PageSplashProps) {
  const [phase, setPhase] = useState<"enter" | "hold" | "exit">("enter");
  const meta = getRouteMeta(pathname);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.setAttribute("data-splash", "active");
    document.body.style.overflow = "hidden";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (reduced) {
      const quickTimer = window.setTimeout(() => {
        document.documentElement.setAttribute("data-splash", "done");
        document.body.style.overflow = "";
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        onComplete();
      }, 160);
      return () => {
        window.clearTimeout(quickTimer);
        document.body.style.overflow = "";
      };
    }

    const tHold = window.setTimeout(() => setPhase("hold"), 40);
    const tExit = window.setTimeout(() => setPhase("exit"), 560);
    const tDone = window.setTimeout(() => {
      document.documentElement.setAttribute("data-splash", "done");
      document.body.style.overflow = "";
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      onComplete();
    }, 960);

    return () => {
      window.clearTimeout(tHold);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      document.body.style.overflow = "";
    };
  }, [pathname, onComplete]);

  const isExiting = phase === "exit";
  const isEntered = phase === "hold";

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9990,
        display: "grid",
        placeItems: "center",
        background:
          "radial-gradient(65% 55% at 50% 45%, rgba(255, 250, 246, 0.72), transparent 72%), #fbe4d2",
        color: "#0b0b0e",
        transform: isExiting ? "translateY(-100%)" : "translateY(0%)",
        transition: "transform 0.42s cubic-bezier(0.76, 0, 0.24, 1)",
        pointerEvents: isExiting ? "none" : "auto",
      }}
    >
      <div
        style={{
          textAlign: "center",
          padding: "0 1.5rem",
          transform: isEntered
            ? "translateY(0)"
            : isExiting
              ? "translateY(-18px)"
              : "translateY(22px)",
          opacity: isEntered ? 1 : 0,
          transition:
            "opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: "0.78rem",
            fontWeight: 700,
            fontStyle: "italic",
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#4f3f36",
          }}
        >
          {meta.eyebrow}
        </p>
        <h2
          style={{
            margin: "0.45rem 0 0",
            fontSize: "clamp(2.6rem, 7vw, 6.2rem)",
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: "-0.03em",
            lineHeight: 0.96,
            color: "#0b0b0e",
          }}
        >
          {meta.title}
        </h2>
        <div
          style={{
            margin: "1.15rem auto 0",
            height: 3,
            width: isEntered ? 120 : 0,
            borderRadius: 999,
            backgroundColor: "#d95d39",
            transition: "width 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>
    </div>
  );
}
