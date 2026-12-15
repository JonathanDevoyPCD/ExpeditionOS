import assert from "node:assert/strict";
import test from "node:test";
import { validateRouteBuildBody } from "../src/lib/routeRequestValidation.mjs";

const anchors = [
  { id: "start", name: "Start", lat: -25, lon: 28 },
  { id: "finish", name: "Finish", lat: -26, lon: 29 },
];

test("rejects malformed bodies, invalid anchors, and duplicate anchor IDs", () => {
  for (const body of [null, [], {}, { anchors: [anchors[0]] }]) {
    assert.equal(validateRouteBuildBody(body).success, false);
  }
  assert.match(validateRouteBuildBody({ anchors: [{ ...anchors[0], lat: 91 }, anchors[1]] }).error, /valid route anchors/);
  assert.match(validateRouteBuildBody({ anchors: [anchors[0], anchors[0]] }).error, /IDs must be unique/);
});

test("enforces anchor limits, required names and IDs, and coordinate bounds", () => {
  const tooManyAnchors = Array.from({ length: 13 }, (_, index) => ({
    id: `anchor-${index}`,
    name: `Anchor ${index}`,
    lat: -25,
    lon: 28,
  }));
  const invalidAnchors = [
    { ...anchors[0], id: "" },
    { ...anchors[0], id: "x".repeat(121) },
    { ...anchors[0], name: "" },
    { ...anchors[0], name: "x".repeat(181) },
    { ...anchors[0], lat: Number.NaN },
    { ...anchors[0], lon: 181 },
  ];

  assert.equal(validateRouteBuildBody({ anchors: tooManyAnchors }).success, false);
  for (const anchor of invalidAnchors) {
    assert.equal(validateRouteBuildBody({ anchors: [anchor, anchors[1]] }).success, false);
  }
});

test("normalizes names and preserves optional preferences and automatic segments", () => {
  const segments = [{ id: "s1", startAnchorId: "start", endAnchorId: "finish", mode: "auto" }];
  const result = validateRouteBuildBody({
    name: "  Ridge Route  ",
    anchors,
    preferences: { bicycleType: "Mountain" },
    segments,
  });

  assert.deepEqual(result, {
    success: true,
    name: "Ridge Route",
    anchors,
    preferences: { bicycleType: "Mountain" },
    segments,
  });
});

test("defaults a blank name to the first and final anchor names", () => {
  assert.equal(validateRouteBuildBody({ name: "   ", anchors }).name, "Start to Finish");
  assert.equal(validateRouteBuildBody({ name: "x".repeat(110), anchors }).name.length, 100);
});

test("rejects segment counts, anchor ordering, modes, and duplicate IDs that do not match the route", () => {
  const segment = { id: "s1", startAnchorId: "start", endAnchorId: "finish", mode: "auto" };
  const invalidCases = [
    [],
    [{ ...segment, startAnchorId: "finish" }],
    [{ ...segment, mode: "unknown" }],
    [segment, { ...segment }],
  ];

  for (const segments of invalidCases) {
    assert.equal(validateRouteBuildBody({ anchors, segments }).success, false);
  }
});

test("requires manual traces to contain valid in-range points", () => {
  const segment = { id: "manual", startAnchorId: "start", endAnchorId: "finish", mode: "manual" };
  const validPoints = [
    { lat: -25, lon: 28 },
    { lat: -25.5, lon: 28.5 },
    { lat: -26, lon: 29 },
  ];

  assert.equal(validateRouteBuildBody({ anchors, segments: [{ ...segment, points: validPoints }] }).success, true);
  assert.equal(validateRouteBuildBody({ anchors, segments: [{ ...segment, points: validPoints.slice(0, 2) }] }).success, false);
  assert.equal(validateRouteBuildBody({ anchors, segments: [{ ...segment, points: [...validPoints.slice(0, 2), { lat: 91, lon: 29 }] }] }).success, false);
});

test("accepts automatic segments without points and rejects malformed or oversized point arrays", () => {
  const segment = { id: "auto", startAnchorId: "start", endAnchorId: "finish", mode: "auto" };
  assert.equal(validateRouteBuildBody({ anchors, segments: [segment] }).success, true);
  assert.equal(validateRouteBuildBody({ anchors, segments: [{ ...segment, points: [{ lat: 91, lon: 0 }] }] }).success, false);
  assert.equal(validateRouteBuildBody({
    anchors,
    segments: [{ ...segment, points: Array.from({ length: 2001 }, () => ({ lat: 0, lon: 0 })) }],
  }).success, false);
});
