import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '@/data/portfolioData';
import './CinematicHero.css';

const FRAME_COUNT = 146;
const TOTAL_HERO_SEQUENCE_MS = 10000;
const MIN_HERO_PLAYBACK_MS = 5500;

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

function drawBrandSeal(ctx, cx, cy, drawW) {
  const outerR = Math.max(24, drawW * 0.038);
  const badgeR = Math.max(16, drawW * 0.025);

  ctx.save();
  // Soft radial studio vignette covering watermark region cleanly
  const mask = ctx.createRadialGradient(cx, cy, badgeR * 0.65, cx, cy, outerR);
  mask.addColorStop(0, 'rgba(11, 11, 14, 0.98)');
  mask.addColorStop(0.7, 'rgba(11, 11, 14, 0.86)');
  mask.addColorStop(1, 'rgba(11, 11, 14, 0)');
  ctx.fillStyle = mask;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Signature obsidian-and-peach geometric GS monogram medallion
  ctx.beginPath();
  ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = '#0b0b0e';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, badgeR * 0.08);
  ctx.strokeStyle = 'rgba(251, 228, 210, 0.55)';
  ctx.stroke();

  ctx.fillStyle = '#fbe4d2';
  ctx.font = `italic 900 ${Math.round(badgeR * 0.92)}px "Space Grotesk", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GS', cx, cy + badgeR * 0.05);
  ctx.restore();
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

  // Seal bottom-right watermark area with matching GS studio brand emblem
  drawBrandSeal(ctx, dx + drawW * 0.906, dy + drawH * 0.833, drawW);
}

export default function CinematicHero() {
  const canvasRef = useRef(null);
  const framesRef = useRef(new Array(FRAME_COUNT).fill(null));
  const currentProgressRef = useRef(0);
  const lastDrawnIdxRef = useRef(-1);
  const unlockedRef = useRef(false);
  const mountTimeRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : Date.now()
  );
  const playbackStartTimeRef = useRef(null);
  const playbackDurationRef = useRef(TOTAL_HERO_SEQUENCE_MS);
  const rafRef = useRef(null);

  const [playProgress, setPlayProgress] = useState(0);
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

  // Cycle roles cleanly across playback
  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.roles.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  // Strict scroll lock throughout full Hero video playback + automatic playback to 10s -> scroll to About
  useEffect(() => {
    let alive = true;
    currentProgressRef.current = 0;
    lastDrawnIdxRef.current = -1;
    unlockedRef.current = false;
    mountTimeRef.current = performance.now();
    playbackStartTimeRef.current = null;
    playbackDurationRef.current = TOTAL_HERO_SEQUENCE_MS;

    document.body.style.overflow = 'hidden';
    if (window.scrollY > 0) {
      window.scrollTo(0, 0);
    }

    const isSplashActive = () =>
      document.documentElement.getAttribute('data-splash') === 'active';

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

    const unlockHeroScroll = () => {
      if (!alive || unlockedRef.current) return;
      unlockedRef.current = true;
      setIsLockedUI(false);
      document.body.style.overflow = '';
    };

    const tick = (now) => {
      if (!alive) return;

      if (!unlockedRef.current) {
        if (document.body.style.overflow !== 'hidden') {
          document.body.style.overflow = 'hidden';
        }
        if (window.scrollY > 0) {
          window.scrollTo(0, 0);
        }
      }

      if (!isSplashActive()) {
        if (playbackStartTimeRef.current === null) {
          playbackStartTimeRef.current = now;
          const elapsedInSplash = now - mountTimeRef.current;
          playbackDurationRef.current = Math.max(
            MIN_HERO_PLAYBACK_MS,
            TOTAL_HERO_SEQUENCE_MS - elapsedInSplash
          );
        }

        const elapsedHero = now - playbackStartTimeRef.current;
        const nextProgress = clamp(elapsedHero / playbackDurationRef.current, 0, 1);

        if (Math.abs(nextProgress - currentProgressRef.current) > 0.001 || nextProgress === 1) {
          currentProgressRef.current = nextProgress;
          setPlayProgress(nextProgress);
        }

        const targetIdx = clampIndex(Math.round(nextProgress * (FRAME_COUNT - 1)));
        if (targetIdx !== lastDrawnIdxRef.current && canvasRef.current) {
          const img = findNearestReadyFrame(targetIdx);
          if (img) {
            drawCoverFrame(canvasRef.current, img);
            lastDrawnIdxRef.current = targetIdx;
          }
        }

        if (nextProgress >= 1 && !unlockedRef.current) {
          unlockHeroScroll();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // Block all manual scroll inputs while Hero video is playing
    const blockWheel = (e) => {
      if (unlockedRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      window.scrollTo(0, 0);
    };

    const blockTouchMove = (e) => {
      if (unlockedRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      window.scrollTo(0, 0);
    };

    const blockScrollKeys = (e) => {
      if (unlockedRef.current) return;
      const scrollKeys = [
        'ArrowDown',
        'ArrowUp',
        'PageDown',
        'PageUp',
        'Home',
        'End',
        ' ',
      ];
      if (scrollKeys.includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const clampScrollPosition = () => {
      if (!unlockedRef.current && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('wheel', blockWheel, { passive: false, capture: true });
    window.addEventListener('touchmove', blockTouchMove, { passive: false, capture: true });
    window.addEventListener('keydown', blockScrollKeys, { capture: true });
    window.addEventListener('scroll', clampScrollPosition, { passive: true, capture: true });

    return () => {
      alive = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('wheel', blockWheel, { capture: true });
      window.removeEventListener('touchmove', blockTouchMove, { capture: true });
      window.removeEventListener('keydown', blockScrollKeys, { capture: true });
      window.removeEventListener('scroll', clampScrollPosition, { capture: true });
      document.body.style.overflow = '';
    };
  }, []);

  // Subtle zoom & pointer depth across full Hero playback
  const zoomScale = 1.02 + playProgress * 0.05;
  const internalPanX = tilt.ry * 1.4;
  const internalPanY = tilt.rx * 1.4;

  // Sequential one-by-one 3D typography reveal
  const greetingT = smoothStep(0.08, 0.28, playProgress);
  const roleT = smoothStep(0.26, 0.50, playProgress);
  const taglineT = smoothStep(0.48, 0.72, playProgress);

  const textColor =
    playProgress < 0.42
      ? '#ffffff'
      : playProgress < 0.72
        ? '#fbe4d2'
        : '#f7c8a4';

  return (
    <section
      className="cinema-hero"
      aria-label="Scroll-Locked Auto-Playing Full-Screen 3D Hero Reveal"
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
            style={{ width: `${Math.round(playProgress * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
}
