/**
 * Procedural atmospheric study canvases used as default fallback artwork for GlassCarousel.
 */
export function paintStudy(seed: number, w = 420, h = 560): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return c;

  const palettes: [string, string, string][] = [
    ["#182230", "#3a5a78", "#fbe4d2"],
    ["#1e1620", "#6c4868", "#f7c8a4"],
    ["#121d1a", "#2f6b58", "#d8f3dc"],
    ["#231814", "#8a4228", "#fad4b4"],
    ["#111827", "#2563eb", "#93c5fd"],
    ["#1a1423", "#4c1d95", "#ddd6fe"],
  ];
  const [c0, c1, c2] = palettes[Math.abs(seed) % palettes.length];

  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c0);
  bg.addColorStop(0.6, c1);
  bg.addColorStop(1, "#0b0b0e");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  const glow = g.createRadialGradient(
    w * (0.35 + ((seed * 17) % 30) / 100),
    h * (0.28 + ((seed * 23) % 35) / 100),
    12,
    w * 0.5,
    h * 0.45,
    w * 0.85
  );
  glow.addColorStop(0, `${c2}66`);
  glow.addColorStop(1, "transparent");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  return c;
}
