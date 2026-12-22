import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import SHAPES from "../scripts/icon-design.js";
import { drawIcons, paint, SIZES } from "../scripts/icons.js";

const pixel = (pixels, size, x, y) => [...pixels.subarray((y * size + x) * 3, (y * size + x) * 3 + 3)];

test("the design draws at every size", (t) => {
  const folder = mkdtempSync(path.join(tmpdir(), "icons-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(path.join(folder, "icons"));
  drawIcons(pathToFileURL(`${folder}/`), { color: "#00205b", shapes: SHAPES });
  for (const [file, size] of Object.entries(SIZES)) {
    const data = readFileSync(path.join(folder, file));
    assert.equal(data.readUInt32BE(16), size, file);
    assert.equal(data.readUInt32BE(20), size, file);
  }
});

test("each kind of shape is filled, over the app's color", () => {
  const shapes = [
    ["box", 0, 0, 100, 100, 10, "#ff0000"],
    ["circle", 256, 256, 50, "#00ff00"],
    ["line", [[0, 400], [512, 400]], 40, "#0000ff"],
    ["polygon", [[400, 0], [512, 0], [512, 112]], "#ffffff"]
  ];
  const pixels = paint(512, "#101010", shapes);
  const at = (x, y) => pixel(pixels, 512, x, y);
  assert.deepEqual(at(50, 50), [255, 0, 0]);
  assert.deepEqual(at(256, 256), [0, 255, 0]);
  assert.deepEqual(at(200, 400), [0, 0, 255]);
  assert.deepEqual(at(490, 20), [255, 255, 255]);
  assert.deepEqual(at(200, 100), [16, 16, 16]);
  assert.throws(() => paint(16, "#101010", [["star", "#ffffff"]]), /one of/);
});
