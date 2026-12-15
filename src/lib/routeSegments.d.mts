import type { RouteAnchor, RouteSegment } from "../types/adventure";
import type { RouteDataset } from "../types/route";

export function createAutomaticRouteSegments(anchors: RouteAnchor[], existingSegments?: RouteSegment[]): RouteSegment[];
export function synchronizeRouteSegments(segments: RouteSegment[], anchors: RouteAnchor[]): RouteSegment[];
export function splitRouteGeometry(
  route: RouteDataset,
  anchors: RouteAnchor[],
  mode?: RouteSegment["mode"],
  source?: string,
): RouteSegment[];
export function composeSegmentCoordinates(segments: RouteSegment[]): Array<{
  lat: number;
  lon: number;
  elevationM?: number;
}>;
