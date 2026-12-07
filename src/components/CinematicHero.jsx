import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '@/data/portfolioData';
import './CinematicHero.css';

const FRAME_COUNT = 146;
// Cap progress per scroll event so every second and pose reveals smoothly during fast scrolling
const MAX_STEP_PER_EVENT = 0.04;

const getFrameSrc = (index) =>
  `/hero-frames/frame_${String(clampIndex(index) + 1).padStart(3, '0')}.webp`;

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function clampIndex(idx) {
  return Math.max(0, Math.min(FRAME_COUNT - 1, idx));
}

function smoothStep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Draw loaded frame image using true zoom-to-fit (cover) positioning on canvas
 */
function drawCoverFrame(canvas, img) {
  if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cw = canvas.width;
  const ch = canvas.height;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  const scale = Math.max(cw / iw, ch / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const dx = (cw - drawW) * 0.5;
  const dy = (ch - drawH) * 0.16;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export default function CinematicHero() {
  const canvasRef = useRef(null);
  const framesRef = useRef(new Array(FRAME_COUNT).fill(null));
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastDrawnIdxRef = useRef(-1);
  const unlockedRef = useRef(false);
  const scrubRafRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isLockedUI, setIsLockedUI] = useState(true);

  // Preload all 146 pose frames cleanly (spread keyframes first, then remaining frames)
  useEffect(() => {
    let alive = true;
    const loadedOrder = [];
    const step = 8;
    for (let s = 0; s < step; s++) {
      for (let i = s; i < FRAME_COUNT; i += step) {
        loadedOrder.push(i);
      }
    }

    loadedOrder.forEach((idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameSrc(idx);
      img.onload = () => {
        if (!alive) return;
        framesRef.current[idx] = img;
        // Immediately paint initial frame 0 once ready
        if (idx === 0 && lastDrawnIdxRef.current === -1 && canvasRef.current) {
          drawCoverFrame(canvasRef.current, img);
          lastDrawnIdxRef.current = 0;
        }
      };
    });

    return () => {
      alive = false;
    };
  }, []);

  // Size canvas cleanly to container * devicePixelRatio for crisp zoom-to-fit rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        const idx = clampIndex(Math.round(currentProgressRef.current * (FRAME_COUNT - 1)));
        const img = framesRef.current[idx] || framesRef.current.find(Boolean);
        if (img) drawCoverFrame(canvas, img);
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
    };
  }, []);

  // Cycle roles gently
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.roles.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  // Sync scroll lock with SplashIntro state
  useEffect(() => {
    targetProgressRef.current = 0;
    currentProgressRef.current = 0;
    unlockedRef.current = false;

    const syncOverflow = () => {
      const splashActive =
        document.documentElement.getAttribute('data-splash') === 'active';
      if (!splashActive && !unlockedRef.current && window.scrollY <= 4) {
        document.body.style.overflow = 'hidden';
      } else if (unlockedRef.current) {
        document.body.style.overflow = '';
      }
    };

    syncOverflow();
    const obs = new MutationObserver(syncOverflow);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-splash'],
    });

    return () => {
      obs.disconnect();
      document.body.style.overflow = '';
    };
  }, []);

  // 60 FPS pose-by-pose canvas scrub synced with scrollProgress
  useEffect(() => {
    let alive = true;

    const findNearestReadyFrame = (targetIdx) => {
      if (framesRef.current[targetIdx]) return framesRef.current[targetIdx];
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        if (targetIdx - offset >= 0 && framesRef.current[targetIdx - offset]) {
          return framesRef.current[targetIdx - offset];
        }
        if (targetIdx + offset < FRAME_COUNT && framesRef.current[targetIdx + offset]) {
          return framesRef.current[targetIdx + offset];
        }
      }
      return null;
    };

    const tick = () => {
      if (!alive) return;

      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentProgressRef.current += diff * 0.16;
        setScrollProgress(currentProgressRef.current);
      } else if (currentProgressRef.current !== targetProgressRef.current) {
        currentProgressRef.current = targetProgressRef.current;
        setScrollProgress(currentProgressRef.current);
      }

      if (currentProgressRef.current >= 0.992 && targetProgressRef.current >= 0.998) {
        if (!unlockedRef.current) {
          unlockedRef.current = true;
          setIsLockedUI(false);
          document.body.style.overflow = '';
        }
      }

      const targetIdx = clampIndex(
        Math.round(currentProgressRef.current * (FRAME_COUNT - 1))
      );
      if (targetIdx !== lastDrawnIdxRef.current && canvasRef.current) {
        const img = findNearestReadyFrame(targetIdx);
        if (img) {
          drawCoverFrame(canvasRef.current, img);
          lastDrawnIdxRef.current = targetIdx;
        }
      }

      scrubRafRef.current = requestAnimationFrame(tick);
    };

    scrubRafRef.current = requestAnimationFrame(tick);
    return () => {
      alive = false;
      if (scrubRafRef.current) cancelAnimationFrame(scrubRafRef.current);
    };
  }, []);

  // Complete Scroll Lock across all 146 poses (3.9s -> 10.0s)
  useEffect(() => {
    const isSplashActive = () =>
      document.documentElement.getAttribute('data-splash') === 'active';

    const advanceHero = (rawDelta) => {
      const normalized = clamp(rawDelta / 1100, -MAX_STEP_PER_EVENT, MAX_STEP_PER_EVENT);
      const next = clamp(targetProgressRef.current + normalized, 0, 1);
      targetProgressRef.current = next;

      if (next < 0.97) {
        unlockedRef.current = false;
        setIsLockedUI(true);
        document.body.style.overflow = 'hidden';
      }
    };

    const shouldLockDown = () =>
      !isSplashActive() && !unlockedRef.current && window.scrollY <= 12;

    const shouldLockUp = () =>
      !isSplashActive() && window.scrollY <= 4 && targetProgressRef.current > 0;

    const onWheel = (e) => {
      if (isSplashActive()) return;
      if (e.deltaY > 0 && shouldLockDown()) {
        e.preventDefault();
        window.scrollTo(0, 0);
        advanceHero(e.deltaY);
      } else if (e.deltaY < 0 && shouldLockUp()) {
        e.preventDefault();
        window.scrollTo(0, 0);
        advanceHero(e.deltaY);
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (isSplashActive()) return;
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartY - currentY;
      touchStartY = currentY;

      if (deltaY > 0 && shouldLockDown()) {
        e.preventDefault();
        window.scrollTo(0, 0);
        advanceHero(deltaY * 1.7);
      } else if (deltaY < 0 && shouldLockUp()) {
        e.preventDefault();
        window.scrollTo(0, 0);
        advanceHero(deltaY * 1.7);
      }
    };

    const onKeyDown = (e) => {
      if (isSplashActive()) return;
      const downKeys = ['ArrowDown', 'PageDown', ' ', 'End'];
      const upKeys = ['ArrowUp', 'PageUp', 'Home'];
      if (downKeys.includes(e.key) && shouldLockDown()) {
        e.preventDefault();
        advanceHero(260);
      } else if (upKeys.includes(e.key) && shouldLockUp()) {
        e.preventDefault();
        advanceHero(-260);
      }
    };

    const onScroll = () => {
      if (isSplashActive()) return;
      if (!unlockedRef.current && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      document.body.style.overflow = '';
    };
  }, []);

  // Keep the pose sequence full-bleed zoomed-to-fit edge-to-edge at all times (zero frame shrink/borders),
  // while revealing typography one by one in 3D space across 3.9s -> 10.0s
  const zoomScale = 1.02 + scrollProgress * 0.05;
  const internalPanX = tilt.ry * 1.4;
  const internalPanY = tilt.rx * 1.4;

  // Sequential one-by-one 3D typography reveal
  const greetingT = smoothStep(0.14, 0.38, scrollProgress);
  const roleT = smoothStep(0.38, 0.66, scrollProgress);
  const taglineT = smoothStep(0.64, 0.9, scrollProgress);

  const textColor =
    scrollProgress < 0.48
      ? '#ffffff'
      : scrollProgress < 0.78
        ? '#fbe4d2'
        : '#f7c8a4';

  return (
    <section
      className="cinema-hero"
      aria-label="Scroll-Locked Full-Screen Zoom-to-Fit 3D Hero Reveal"
      onMouseMove={(e) => {
        const rx = (e.clientY / window.innerHeight - 0.5) * -4;
        const ry = (e.clientX / window.innerWidth - 0.5) * 5;
        setTilt({ rx, ry });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="cinema-hero__sticky"
        style={{ touchAction: isLockedUI ? 'none' : 'pan-y' }}
      >
        {/* Strictly Full-Screen Zoom-to-Fit Frame Sequence (no shrunk margins or borders) */}
        <div className="cinema-hero__video-3d-frame" aria-hidden="true">
          <canvas
            ref={canvasRef}
            className="cinema-hero__canvas"
            style={{
              transform: `translate3d(${internalPanX}px, ${internalPanY}px, 0) scale(${zoomScale})`,
            }}
          />
        </div>

        {/* 3D Sequential One-by-One Identity Layer */}
        <div
          className="cinema-hero__hud container"
          style={{
            transform: `perspective(1200px) rotateX(${tilt.rx * 0.45}deg) rotateY(${tilt.ry * 0.45}deg)`,
          }}
        >
          <div className="cinema-hero__identity">
            <p
              className="cinema-hero__greeting"
              style={{
                opacity: greetingT,
                color: textColor,
                transform: `perspective(900px) translate3d(0, ${(1 - greetingT) * 34}px, ${greetingT * 32}px) rotateX(${(1 - greetingT) * -40}deg)`,
              }}
            >
              {PROFILE.greeting} <span>{PROFILE.name}</span>
            </p>

            <div
              className="cinema-hero__role-rotator"
              style={{
                opacity: roleT,
                transform: `perspective(900px) translate3d(0, ${(1 - roleT) * 42}px, ${roleT * 48}px) rotateX(${(1 - roleT) * -42}deg)`,
              }}
            >
              <span
                key={roleIndex}
                className="cinema-hero__role-text"
                style={{ color: textColor }}
              >
                {PROFILE.roles[roleIndex]}
              </span>
            </div>

            <p
              className="cinema-hero__tagline"
              style={{
                opacity: taglineT,
                color: textColor,
                transform: `perspective(900px) translate3d(0, ${(1 - taglineT) * 36}px, ${taglineT * 26}px) rotateX(${(1 - taglineT) * -35}deg)`,
              }}
            >
              “Full-Stack Engineering, Interactive 3D &amp; Data Pipelines — Built to Scale.”
            </p>
          </div>
        </div>

        {/* Hairline progress */}
        <div className="cinema-hero__progress-bar" aria-hidden="true">
          <div
            className="cinema-hero__progress-fill"
            style={{ width: `${Math.round(scrollProgress * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
}
