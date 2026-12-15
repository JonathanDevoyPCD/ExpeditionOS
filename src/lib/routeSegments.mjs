export function createAutomaticRouteSegments(anchors, existingSegments = []) {
  return anchors.slice(0, -1).map((start, index) => {
    const end = anchors[index + 1];
    const existing = existingSegments.find((segment) => segment.startAnchorId === start.id && segment.endAnchorId === end.id);
    return existing ?? {
      id: `segment:${start.id}:${end.id}`,
      startAnchorId: start.id,
      endAnchorId: end.id,
      mode: "auto",
      points: [],
    };
  });
}

export function synchronizeRouteSegments(segments, anchors) {
  return createAutomaticRouteSegments(anchors, segments).map((segment, index) => {
    if (segment.mode !== "manual" || segment.points.length < 2) return segment;
    const start = anchors[index];
    const end = anchors[index + 1];
    return {
      ...segment,
      points: [
        { ...segment.points[0], lat: start.lat, lon: start.lon },
        ...segment.points.slice(1, -1),
        { ...segment.points.at(-1), lat: end.lat, lon: end.lon },
      ],
    };
  });
}

export function splitRouteGeometry(route, anchors, mode = "manual", source = route.source) {
  if (!route?.points?.length || anchors.length < 2) return [];
  const points = route.points;
  const indices = [0];
  let previousIndex = 0;

  for (let anchorIndex = 1; anchorIndex < anchors.length - 1; anchorIndex += 1) {
    const anchor = anchors[anchorIndex];
    const lastAllowedIndex = Math.max(previousIndex, points.length - (anchors.length - anchorIndex));
    let closestIndex = previousIndex;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (let pointIndex = previousIndex; pointIndex <= lastAllowedIndex; pointIndex += 1) {
      const point = points[pointIndex];
      const latitudeScale = Math.cos(anchor.lat * Math.PI / 180);
      const longitudeDelta = (point.lon - anchor.lon) * latitudeScale;
      const latitudeDelta = point.lat - anchor.lat;
      const distance = longitudeDelta * longitudeDelta + latitudeDelta * latitudeDelta;
      if (distance < closestDistance) {
        closestIndex = pointIndex;
        closestDistance = distance;
      }
    }
    indices.push(closestIndex);
    previousIndex = closestIndex;
  }
  indices.push(points.length - 1);

  return anchors.slice(0, -1).map((start, index) => {
    const end = anchors[index + 1];
    const segmentPoints = points.slice(indices[index], indices[index + 1] + 1);
    return {
      id: `segment:${start.id}:${end.id}`,
      startAnchorId: start.id,
      endAnchorId: end.id,
      mode,
      points: segmentPoints.length > 1 ? segmentPoints : [points[indices[index]], points[indices[index + 1]]],
      source,
    };
  });
}

export function composeSegmentCoordinates(segments) {
  const coordinates = [];
  for (const segment of segments) {
    for (const point of segment.points) {
      const previous = coordinates.at(-1);
      if (previous && Math.abs(previous.lat - point.lat) < 1e-10 && Math.abs(previous.lon - point.lon) < 1e-10) continue;
      coordinates.push({ lat: point.lat, lon: point.lon, elevationM: point.elevationM });
    }
  }
  return coordinates;
}
