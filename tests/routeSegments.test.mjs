import assert from "node:assert/strict";
import test from "node:test";
import {
  composeSegmentCoordinates,
  createAutomaticRouteSegments,
  splitRouteGeometry,
  synchronizeRouteSegments,
} from "../src/lib/routeSegments.mjs";

const anchors = [
  { id: "start", lat: 0, lon: 0 },
  { id: "middle", lat: 0, lon: 1 },
  { id: "finish", lat: 0, lon: 2 },
];

test("keeps unchanged segment geometry and creates automatic segments for new anchor pairs", () => {
  const previous = [{
    id: "manual-one",
    startAnchorId: "start",
    endAnchorId: "middle",
    mode: "manual",
    points: [{ lat: 0, lon: 0 }, { lat: 0.2, lon: 0.5 }, { lat: 0, lon: 1 }],
  }];
  const next = synchronizeRouteSegments(previous, anchors);
  assert.equal(next[0].id, "manual-one");
  assert.equal(next[0].mode, "manual");
  assert.deepEqual(next[0].points[1], { lat: 0.2, lon: 0.5 });
  assert.equal(next[1].mode, "auto");
  assert.deepEqual(next[1].points, []);
});

test("moves a manual segment's endpoints with its anchors and preserves traced points", () => {
  const previous = [{
    id: "manual-one",
    startAnchorId: "start",
    endAnchorId: "middle",
    mode: "manual",
    points: [
      { lat: 0, lon: 0 },
      { lat: 0.2, lon: 0.5 },
      { lat: 0, lon: 1 },
    ],
  }];
  const movedAnchors = [
    { ...anchors[0], lat: -0.1, lon: -0.2 },
    { ...anchors[1], lat: 0.1, lon: 1.2 },
    anchors[2],
  ];

  const [segment] = synchronizeRouteSegments(previous, movedAnchors);

  assert.deepEqual(segment.points, [
    { lat: -0.1, lon: -0.2 },
    { lat: 0.2, lon: 0.5 },
    { lat: 0.1, lon: 1.2 },
  ]);
});

test("splits a legacy route without losing or duplicating its geometry", () => {
  const points = [
    { lat: 0, lon: 0, elevationM: 10, distanceKm: 0 },
    { lat: 0, lon: 0.5, elevationM: 15, distanceKm: 55 },
    { lat: 0, lon: 1, elevationM: 20, distanceKm: 111 },
    { lat: 0, lon: 1.5, elevationM: 15, distanceKm: 166 },
    { lat: 0, lon: 2, elevationM: 10, distanceKm: 222 },
  ];
  const segments = splitRouteGeometry({ source: "legacy", points }, anchors);
  assert.equal(segments.length, 2);
  assert.ok(segments.every((segment) => segment.mode === "manual"));
  assert.deepEqual(composeSegmentCoordinates(segments), points.map(({ lat, lon, elevationM }) => ({ lat, lon, elevationM })));
});

test("joins adjacent segments once while retaining distinct coordinates", () => {
  const coordinates = composeSegmentCoordinates([
    { points: [{ lat: 0, lon: 0, elevationM: 1 }, { lat: 0, lon: 1, elevationM: 2 }] },
    { points: [{ lat: 0, lon: 1, elevationM: 2 }, { lat: 1, lon: 2, elevationM: 3 }] },
  ]);
  assert.deepEqual(coordinates.map(({ lat, lon }) => [lat, lon]), [[0, 0], [0, 1], [1, 2]]);
});

test("creates a fresh automatic segment for each adjacent anchor pair", () => {
  assert.deepEqual(createAutomaticRouteSegments(anchors).map((segment) => [segment.startAnchorId, segment.endAnchorId]), [
    ["start", "middle"],
    ["middle", "finish"],
  ]);
});
