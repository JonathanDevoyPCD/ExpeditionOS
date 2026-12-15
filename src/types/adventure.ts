import type { RouteDataset, RoutePoint } from "@/types/route";

export type AdventureVisibility = "private" | "public";
export type AdventureAccessRole = "owner" | "editor" | "viewer";

export function adventureRoleLabel(role: AdventureAccessRole) {
  return role === "owner" ? "Creator" : role === "editor" ? "Contributor" : "Viewer";
}

export type RouteAnchorKind = "start" | "via" | "overnight" | "finish";

export type RoutePreferences = {
  bicycleType: "Road" | "Hybrid" | "Mountain";
  hillPreference: "balanced" | "avoid" | "embrace";
  roadPreference: "balanced" | "avoid_major" | "prefer_roads";
};

export type RouteAnchor = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  day?: number;
  kind?: RouteAnchorKind;
  reason?: string;
};

export type RouteSegmentPoint = Pick<RoutePoint, "lat" | "lon"> & Partial<Pick<RoutePoint, "elevationM" | "distanceKm">>;

export type RouteSegmentInput = {
  id: string;
  startAnchorId: string;
  endAnchorId: string;
  mode: "auto" | "manual";
  points?: RouteSegmentPoint[];
};

export type RouteSegment = {
  id: string;
  startAnchorId: string;
  endAnchorId: string;
  mode: "auto" | "manual";
  points: RouteSegmentPoint[];
  source?: string;
};

export type GeocodeResult = {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  region?: string;
};

export type CopilotBlueprint = {
  name: string;
  summary: string;
  days: number;
  isRoundTrip: boolean;
  anchors: Array<{
    name: string;
    searchQuery: string;
    day: number;
    kind: RouteAnchorKind;
    reason: string;
  }>;
  dailyPlan: Array<{
    day: number;
    title: string;
    summary: string;
    targetDistanceKm: number;
  }>;
  lodgingGuidance: string[];
};

export type AdventurePlan = {
  id: string;
  name: string;
  description: string;
  source: "gpx" | "manual" | "copilot";
  createdAt: string;
  updatedAt: string;
  days: number;
  startsOn?: string;
  departureTime?: string;
  route: RouteDataset;
  anchors: RouteAnchor[];
  routeSegments?: RouteSegment[];
  blueprint?: CopilotBlueprint;
  preferences?: RoutePreferences;
  visibility: AdventureVisibility;
  access?: {
    ownerId: string;
    role: AdventureAccessRole;
    isMember: boolean;
  };
};
