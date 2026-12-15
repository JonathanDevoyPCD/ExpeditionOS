function validAnchor(value) {
  return value &&
    typeof value.id === "string" && value.id.length > 0 && value.id.length <= 120 &&
    typeof value.name === "string" && value.name.length > 0 && value.name.length <= 180 &&
    Number.isFinite(value.lat) && Number.isFinite(value.lon) &&
    Math.abs(value.lat) <= 90 && Math.abs(value.lon) <= 180;
}

function validPoints(points) {
  return Array.isArray(points) && points.length <= 2000 && points.every((point) =>
    point &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lon) &&
    Math.abs(point.lat) <= 90 &&
    Math.abs(point.lon) <= 180,
  );
}

function validSegment(value, index, anchors) {
  if (
    !value ||
    typeof value.id !== "string" ||
    value.id.length === 0 ||
    value.id.length > 160 ||
    value.startAnchorId !== anchors[index].id ||
    value.endAnchorId !== anchors[index + 1].id ||
    (value.mode !== "auto" && value.mode !== "manual")
  ) return false;
  if (value.mode === "auto") return value.points === undefined || validPoints(value.points);
  return Array.isArray(value.points) && value.points.length >= 3 && validPoints(value.points);
}

export function validateRouteBuildBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { success: false, error: "Provide between two and twelve valid route anchors." };
  }
  if (!Array.isArray(body.anchors) || body.anchors.length > 12 || !body.anchors.every(validAnchor)) {
    return { success: false, error: "Provide between two and twelve valid route anchors." };
  }
  const anchors = body.anchors;
  if (anchors.length < 2) {
    return { success: false, error: "Add at least a start and finish." };
  }
  if (new Set(anchors.map((anchor) => anchor.id)).size !== anchors.length) {
    return { success: false, error: "Route anchor IDs must be unique." };
  }

  const name = (typeof body.name === "string" ? body.name.trim().slice(0, 100) : "") ||
    `${anchors[0].name} to ${anchors.at(-1).name}`;
  const preferences = body.preferences && typeof body.preferences === "object" ? body.preferences : undefined;
  if (body.segments !== undefined && (
    !Array.isArray(body.segments) ||
    body.segments.length !== anchors.length - 1 ||
    !body.segments.every((segment, index) => validSegment(segment, index, anchors)) ||
    new Set(body.segments.map((segment) => segment.id)).size !== body.segments.length
  )) {
    return {
      success: false,
      error: "Each pair of adjacent anchors needs a valid automatic or manually traced segment.",
    };
  }

  return {
    success: true,
    name,
    anchors,
    preferences,
    segments: body.segments,
  };
}
