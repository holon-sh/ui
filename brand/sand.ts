import { marks } from "@holon-sh/design";

/**
 * Draws the logomark in sand, as on the landing: grains lie thick along its
 * edges and thin out with distance. Its color is white in both appearances.
 */
export function drawSand(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, devicePixelRatio);
  const size = Math.round(canvas.clientWidth * ratio);
  const art = canvas.getContext("2d");
  if (!size || !art) return;
  canvas.width = canvas.height = size;

  // A blurred silhouette says how near each pixel is to an edge
  const extent = 24.3;
  const scale = (size * 0.74) / extent;
  const inset = (size - extent * scale) / 2;
  const mark = new Path2D(marks.logomark.path);
  const shade = (blur: number) => {
    const layer = document.createElement("canvas");
    layer.width = layer.height = size;
    const ink = layer.getContext("2d", { willReadFrequently: true })!;
    // The shape itself stays off the canvas; only its shadow lands on it
    ink.shadowColor = "#fff";
    ink.shadowBlur = blur;
    ink.shadowOffsetX = size * 2;
    ink.translate(inset - size * 2, inset);
    ink.scale(scale, scale);
    ink.fill(mark, "evenodd");
    return ink.getImageData(0, 0, size, size).data;
  };
  const solid = shade(0);
  const near = shade(size * 0.05);

  // The same grains every time
  let seed = 7;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  art.fillStyle = "#fff";
  const grain = 0.7 * ratio;
  for (let i = 0; i < size * size * 0.7; i++) {
    const x = random() * size;
    const y = random() * size;
    const at = (Math.floor(y) * size + Math.floor(x)) * 4 + 3;
    if (solid[at]! > 127) continue;
    const closeness = Math.min(1, (near[at]! / 255) * 2);
    if (random() < closeness ** 1.6) art.fillRect(x, y, grain, grain);
  }
}
