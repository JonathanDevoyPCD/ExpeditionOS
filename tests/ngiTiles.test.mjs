import assert from "node:assert/strict";
import test from "node:test";
import { resolveNgiTopographicTile } from "../src/lib/ngiTiles.mjs";

test("converts MapLibre XYZ rows to the NGI TMS tile row", () => {
  assert.deepEqual(resolveNgiTopographicTile("50k", 15, 18670, 19664), {
    status: 200,
    url: "https://htonl.dev.openstreetmap.org/ngi-tiles/tiles/50k/15/18670/13103.png",
  });
});

test("allows only supported layers, zooms, and tile coordinates", () => {
  assert.equal(resolveNgiTopographicTile("other", 12, 2333, 2458).status, 400);
  assert.equal(resolveNgiTopographicTile("50k", 3, 0, 0).status, 400);
  assert.equal(resolveNgiTopographicTile("50k", 16, 18670, 19664).status, 400);
  assert.equal(resolveNgiTopographicTile("250k", 12, 2333, 2458).status, 400);
});

test("supports 1:50,000 tiles at the lowest available zoom", () => {
  assert.deepEqual(resolveNgiTopographicTile("50k", 4, 9, 9), {
    status: 200,
    url: "https://htonl.dev.openstreetmap.org/ngi-tiles/tiles/50k/4/9/6.png",
  });
});

test("does not proxy tiles outside NGI map coverage", () => {
  assert.equal(resolveNgiTopographicTile("50k", 15, 0, 0).status, 404);
});
