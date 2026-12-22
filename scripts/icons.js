// Draws the icons from icon-design.js, with nothing to install: "npm run icons".
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { crc32, deflateSync } from "node:zlib";

export const SIZES = { "icons/icon-192.png": 192, "icons/icon-512.png": 512, "icons/apple-touch-icon.png": 180 };

const rgb = (color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

// How far a point is from the line from a to b
function near(x, y, [ax, ay], [bx, by]) {
  const [vx, vy] = [bx - ax, by - ay];
  const along = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(x - ax - vx * along, y - ay - vy * along);
}

// Each kind gives the distance from a point to the shape's edge, negative inside it
const KINDS = {
  box: (left, top, width, height, corner) => (x, y) => {
    const dx = Math.abs(x - left - width / 2) - (width / 2 - corner);
    const dy = Math.abs(y - top - height / 2) - (height / 2 - corner);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - corner;
  },
  circle: (cx, cy, radius) => (x, y) => Math.hypot(x - cx, y - cy) - radius,
  line: (points, thickness) => (x, y) =>
    Math.min(...points.slice(1).map((point, at) => near(x, y, points[at], point))) - thickness / 2,
  polygon: (points) => (x, y) => {
    let inside = false;
    let distance = Infinity;
    points.forEach((a, at) => {
      const b = points[(at + 1) % points.length];
      distance = Math.min(distance, near(x, y, a, b));
      if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) inside = !inside;
    });
    return inside ? -distance : distance;
  }
};

// The pixels of a square icon, three bytes each
export function paint(size, color, shapes) {
  const pixels = Buffer.alloc(size * size * 3, Buffer.from(rgb(color)));
  const scale = size / 512;
  for (const [kind, ...values] of shapes) {
    if (!KINDS[kind]) throw new Error(`A shape is one of: ${Object.keys(KINDS).join(", ")}.`);
    const ink = rgb(values.pop());
    const distance = KINDS[kind](...values);
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        // Partly covered pixels are blended, which smooths the edges
        const cover = Math.min(1, 0.5 - distance((column + 0.5) / scale, (row + 0.5) / scale) * scale);
        if (cover <= 0) continue;
        const at = (row * size + column) * 3;
        ink.forEach((value, part) => (pixels[at + part] = Math.round(pixels[at + part] * (1 - cover) + value * cover)));
      }
    }
  }
  return pixels;
}

function png(size, pixels) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2], 8);
  const rows = Array.from({ length: size }, (_, row) => [Buffer.from([0]), pixels.subarray(row * size * 3, (row + 1) * size * 3)]);
  return Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows.flat()))), chunk("IEND", Buffer.alloc(0))]);
}

export function drawIcons(root, { color, shapes }) {
  for (const [file, size] of Object.entries(SIZES)) writeFileSync(new URL(file, root), png(size, paint(size, color, shapes)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL("../", import.meta.url);
  const color = JSON.parse(readFileSync(new URL("manifest.webmanifest", root), "utf8")).theme_color;
  const { default: shapes } = await import("./icon-design.js");
  drawIcons(root, { color, shapes });
  console.log(`Drew ${Object.keys(SIZES).join(", ")}.`);
}
