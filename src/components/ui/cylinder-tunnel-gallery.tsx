"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import * as THREE from "three";

// #region tunnel
export const TUBE = { radius: 6, length: 70, around: 14, rings: 28, fill: 0.93 };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** Camera for dive progress p (0 = at the mouth looking down the tube, 1 = turned to face the wall). */
export function cameraAt(p: number) {
  const dive = smooth(0, 0.62, p);
  const turn = smooth(0.55, 1, p);
  const z = -2 - dive * (TUBE.length - 16) - turn * 4;
  return { z, y: -turn * TUBE.radius * 0.18, pitch: turn * (Math.PI / 2) };
}

/** Centre and orientation of tile (ring, i): on the inner wall, facing the axis, image-up along +z.
 * Rings alternate by half a tile, like brickwork. */
export function tileAt(ring: number, i: number) {
  const step = (Math.PI * 2) / TUBE.around;
  const theta = i * step + (ring % 2 ? step / 2 : 0);
  const pitch = TUBE.length / TUBE.rings;
  return {
    x: TUBE.radius * Math.cos(theta),
    y: TUBE.radius * Math.sin(theta),
    z: -(ring + 0.5) * pitch,
    theta,
    w: TUBE.radius * step * TUBE.fill,
    h: pitch * TUBE.fill,
  };
}

/** Which photo a tile shows: neighbours around and along the tube never repeat. */
export function photoFor(ring: number, i: number, n: number) {
  return (i * 3 + ring * 5 + (ring % 2) * 7) % n;
}

/** The unattended loop: dive in, hold on the wall, float back out (period in s). */
export function autoDive(t: number, period = 11) {
  const c = (t % period) / period;
  if (c < 0.12) return 0;
  if (c < 0.5) return smooth(0.12, 0.5, c);
  if (c < 0.66) return 1;
  return 1 - smooth(0.66, 1, c);
}
// #endregion

export type TunnelImage = { src: string; alt?: string };

export type CylinderTunnelGalleryProps = {
  images?: TunnelImage[];
  /** "scroll": the dive follows page scroll through a pinned track. "auto": it loops on its own. */
  mode?: "scroll" | "auto";
  /** Scroll length of the track in scroll mode (a CSS length). */
  track?: string;
  /** Height of the pinned view. */
  height?: string;
  /** Twist speed in turns per minute. */
  spin?: number;
  /** Backdrop color behind and around the tunnel entrance. */
  backgroundColor?: string;
  /** Inner backing cylinder color between tiles. */
  groutColor?: string;
  className?: string;
  style?: CSSProperties;
};

const achImg = (fileName: string) =>
  encodeURI(`/achivements/${fileName}`).replace(/\(/g, "%28").replace(/\)/g, "%29");

const DEFAULT_IMAGES: TunnelImage[] = [
  { src: "/images/cert-cyber-ai.jpg", alt: "Thoothukudi Cyber Hackathon — Best Prototype" },
  { src: "/images/cert-ml-hardware.jpg", alt: "Smart India Hackathon Hardware Finalist" },
  { src: "/images/gauthaman-portrait.jpg", alt: "Gauthaman S — Full-Stack & Data Engineer" },
  { src: "/images/project-tas.jpg", alt: "TAS Organic Heritage Django Platform" },
  { src: "/images/project-holy-motors.jpg", alt: "Holy Motors Sustainable Mobility" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.45 AM.jpeg"), alt: "On-Stage Recognition & Award Ceremony" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.46 AM.jpeg"), alt: "Academic & Hackathon Stage Portrait" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.47 AM.jpeg"), alt: "Jury Recognition & Innovation Award" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.48 AM.jpeg"), alt: "Honoring Technical Finalists" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.49 AM.jpeg"), alt: "Engineering Milestone Presentation" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.50 AM.jpeg"), alt: "Departmental Excellence Felicitation" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM.jpeg"), alt: "Team Collaboration & Mentorship Honor" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.51 AM (1).jpeg"), alt: "Cybersecurity & AI Prototype Showcase" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.49.07 AM.jpeg"), alt: "Verified Competition Finalist Stage" },
  { src: achImg("WhatsApp Image 2026-12-07 at 8.48.45 AM (1).jpeg"), alt: "Technical Excellence Recognition" },
];

const CSS =
  ".ctg-root{position:relative;display:block;width:100%;margin:0;padding:0;border:0}" +
  ".ctg-pin{position:sticky;top:0;width:100%;overflow:hidden;margin:0;padding:0;border:0}" +
  ".ctg-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y;border:0;outline:0}" +
  ".ctg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}";

/** A white rounded-rectangle mask, so tiles get soft corners without extra geometry. */
function roundedMask() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(3, 3, 122, 122, 9);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

/** Apply cover-style UVs so rectangular photos never stretch inside curved wall tiles. */
function applyCoverUV(tex: THREE.Texture, tileAspect: number) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  if (!img?.width || !img?.height) return;
  const imgAspect = img.width / img.height;
  if (imgAspect > tileAspect) {
    const rx = tileAspect / imgAspect;
    tex.repeat.set(rx, 1);
    tex.offset.set((1 - rx) * 0.5, 0);
  } else {
    const ry = imgAspect / tileAspect;
    tex.repeat.set(1, ry);
    tex.offset.set(0, (1 - ry) * 0.62);
  }
  tex.needsUpdate = true;
}

export default function CylinderTunnelGallery({
  images = DEFAULT_IMAGES,
  mode = "scroll",
  track = "320svh",
  height = "100svh",
  spin = 1.4,
  backgroundColor = "#fbe4d2",
  groutColor = "#f3d5be",
  className,
  style,
}: CylinderTunnelGalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const list = images.length ? images : DEFAULT_IMAGES;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return;
    }

    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.setClearColor(new THREE.Color(backgroundColor), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
    camera.rotation.order = "YXZ";
    const tube = new THREE.Group();
    scene.add(tube);

    // Grout backing cylinder seen from inside behind the curved brick wall of tiles
    const wallGeo = new THREE.CylinderGeometry(
      TUBE.radius + 0.45,
      TUBE.radius + 0.45,
      TUBE.length + 2,
      64,
      1,
      true
    );
    wallGeo.rotateX(Math.PI / 2);
    wallGeo.translate(0, 0, -TUBE.length / 2);
    const wallMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(groutColor),
      side: THREE.BackSide,
    });
    tube.add(new THREE.Mesh(wallGeo, wallMat));

    // Far obsidian cap inside the depth of the cylinder
    const endGeo = new THREE.CircleGeometry(TUBE.radius + 0.5, 64);
    const endMat = new THREE.MeshBasicMaterial({ color: 0x0b0b0d });
    const end = new THREE.Mesh(endGeo, endMat);
    end.position.z = -TUBE.length + 0.02;
    tube.add(end);

    const sample = tileAt(0, 0);
    const tileAspect = sample.w / sample.h;

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const mask = roundedMask();
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const textures = list.map((im) => {
      const t = loader.load(im.src, (loaded) => {
        applyCoverUV(loaded, tileAspect);
      });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    });

    const tileGeo = new THREE.PlaneGeometry(sample.w, sample.h);
    const n = textures.length;
    const groups: { mesh: THREE.InstancedMesh; slots: { ring: number; i: number }[] }[] = [];
    const byPhoto: { ring: number; i: number }[][] = textures.map(() => []);
    for (let ring = 0; ring < TUBE.rings; ring++) {
      for (let i = 0; i < TUBE.around; i++) {
        byPhoto[photoFor(ring, i, n)].push({ ring, i });
      }
    }

    const mats: THREE.MeshBasicMaterial[] = [];
    const m4 = new THREE.Matrix4();
    const basis = (t: ReturnType<typeof tileAt>, lift: number, scale: number) => {
      const s = Math.sin(t.theta);
      const c = Math.cos(t.theta);
      m4.makeBasis(
        new THREE.Vector3(s * scale, -c * scale, 0),
        new THREE.Vector3(0, 0, scale),
        new THREE.Vector3(-c, -s, 0)
      );
      m4.setPosition(t.x * (1 - lift), t.y * (1 - lift), t.z);
      return m4;
    };

    textures.forEach((tex, k) => {
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        alphaMap: mask,
        alphaTest: 0.5,
      });
      mats.push(mat);
      const slots = byPhoto[k];
      const mesh = new THREE.InstancedMesh(tileGeo, mat, Math.max(1, slots.length));
      mesh.count = slots.length;
      slots.forEach((sl, j) => mesh.setMatrixAt(j, basis(tileAt(sl.ring, sl.i), 0, 1)));
      mesh.instanceMatrix.needsUpdate = true;
      tube.add(mesh);
      groups.push({ mesh, slots });
    });

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    let hovered: { g: number; j: number } | null = null;
    let hoverAmt = 0;
    const setTile = (g: number, j: number, amt: number) => {
      const sl = groups[g].slots[j];
      groups[g].mesh.setMatrixAt(j, basis(tileAt(sl.ring, sl.i), 0.06 * amt, 1 + 0.08 * amt));
      groups[g].mesh.instanceMatrix.needsUpdate = true;
    };

    let W = 1;
    let H = 1;
    const resize = (w: number, h: number) => {
      W = Math.max(1, w);
      H = Math.max(1, h);
      gl.setSize(W, H, false);
      camera.aspect = W / H;
      camera.fov = W < 640 ? 80 : 70;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(([e]) => resize(e.contentRect.width, e.contentRect.height));
    ro.observe(canvas);

    let scrollP = 0;
    const readScroll = () => {
      if (mode !== "scroll") return;
      const r = root.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      scrollP = run > 0 ? clamp01(-r.top / run) : 0;
    };
    window.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    const onMove = (e: PointerEvent) => {
      ndc.set((e.offsetX / W) * 2 - 1, -(e.offsetY / H) * 2 + 1);
    };
    const onLeave = () => ndc.set(9, 9);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let p = 0;
    let twist = 0;
    let last = performance.now();
    const born = last;
    let raf = 0;
    let visible = true;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const target = mode === "auto" ? autoDive((now - born) / 1000) : scrollP;
      p += (target - p) * Math.min(1, dt * 6);
      twist += dt * spin * ((Math.PI * 2) / 60);
      tube.rotation.z = twist;

      const cam = cameraAt(p);
      camera.position.set(0, cam.y, cam.z);
      camera.rotation.set(cam.pitch, 0, 0);

      let hit: { g: number; j: number } | null = null;
      if (ndc.x < 2) {
        ray.setFromCamera(ndc, camera);
        let best = Infinity;
        groups.forEach((gr, g) => {
          const hits = ray.intersectObject(gr.mesh, false);
          if (hits.length && hits[0].distance < best && hits[0].instanceId != null) {
            best = hits[0].distance;
            hit = { g, j: hits[0].instanceId };
          }
        });
      }

      const h = hit as { g: number; j: number } | null;
      if (!h || !hovered || h.g !== hovered.g || h.j !== hovered.j) {
        if (hovered) setTile(hovered.g, hovered.j, 0);
        hovered = h;
        hoverAmt = 0;
      }
      if (hovered) {
        hoverAmt += (1 - hoverAmt) * Math.min(1, dt * 10);
        setTile(hovered.g, hovered.j, hoverAmt);
      }

      canvas.style.cursor = hovered ? "pointer" : "";
      gl.render(scene, camera);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", readScroll);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      groups.forEach((g) => g.mesh.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      mask.dispose();
      tileGeo.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      endGeo.dispose();
      endMat.dispose();
      gl.dispose();
    };
  }, [list, mode, spin, backgroundColor, groutColor]);

  return (
    <div
      ref={rootRef}
      className={"ctg-root" + (className ? " " + className : "")}
      style={{ height: mode === "scroll" ? track : height, ...style }}
    >
      <style>{CSS}</style>
      <div
        className="ctg-pin"
        style={{ height, minHeight: height, backgroundColor }}
      >
        <canvas ref={canvasRef} className="ctg-canvas" aria-hidden="true" />
      </div>
      <ul className="ctg-sr">
        {list.map((im, i) => (
          <li key={i}>{im.alt ?? "Image " + (i + 1)}</li>
        ))}
      </ul>
    </div>
  );
}
