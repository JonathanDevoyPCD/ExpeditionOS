import { NextResponse, type NextRequest } from "next/server";
import { buildBicycleRoute, buildHybridBicycleRoute } from "@/lib/routeProviders";
import type { RouteAnchor, RoutePreferences, RouteSegmentInput } from "@/types/adventure";

export const runtime = "nodejs";
export const maxDuration = 60;

function validAnchor(value: RouteAnchor) {
  return value &&
    typeof value.id === "string" && value.id.length > 0 && value.id.length <= 120 &&
    typeof value.name === "string" && value.name.length > 0 && value.name.length <= 180 &&
    Number.isFinite(value.lat) && Number.isFinite(value.lon) &&
    Math.abs(value.lat) <= 90 && Math.abs(value.lon) <= 180;
}

function validSegment(value: RouteSegmentInput, index: number, anchors: RouteAnchor[]) {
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

function validPoints(points: RouteSegmentInput["points"]) {
  return Array.isArray(points) && points.length <= 2000 && points.every((point) =>
    point &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lon) &&
    Math.abs(point.lat) <= 90 &&
    Math.abs(point.lon) <= 180,
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { name?: string; anchors?: RouteAnchor[]; preferences?: RoutePreferences; segments?: RouteSegmentInput[] };
    if (!Array.isArray(body.anchors) || body.anchors.length > 12 || !body.anchors.every(validAnchor)) {
      return NextResponse.json({ error: "Provide between two and twelve valid route anchors." }, { status: 400 });
    }
    const anchors = body.anchors;
    if (anchors.length < 2) return NextResponse.json({ error: "Add at least a start and finish." }, { status: 400 });
    if (new Set(anchors.map((anchor) => anchor.id)).size !== anchors.length) {
      return NextResponse.json({ error: "Route anchor IDs must be unique." }, { status: 400 });
    }
    const name = (typeof body.name === "string" ? body.name.trim().slice(0, 100) : "") || `${anchors[0].name} to ${anchors.at(-1)!.name}`;
    const preferences = body.preferences && typeof body.preferences === "object" ? body.preferences : undefined;
    if (body.segments !== undefined && (
      !Array.isArray(body.segments) ||
      body.segments.length !== anchors.length - 1 ||
      !body.segments.every((segment, index) => validSegment(segment, index, anchors)) ||
      new Set(body.segments.map((segment) => segment.id)).size !== body.segments.length
    )) {
      return NextResponse.json({ error: "Each pair of adjacent anchors needs a valid automatic or manually traced segment." }, { status: 400 });
    }

    if (body.segments) {
      const result = await buildHybridBicycleRoute(
        anchors,
        name,
        "OpenStreetMap routing via Valhalla · elevation via Open-Meteo",
        preferences,
        body.segments,
      );
      return NextResponse.json({ ...result, anchors });
    }

    const route = await buildBicycleRoute(anchors, name, "OpenStreetMap routing via Valhalla · elevation via Open-Meteo", preferences);
    return NextResponse.json({ route, anchors });
  } catch (error) {
    console.error("Bicycle route build failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: error instanceof Error ? error.message : "The route could not be built." }, { status: 502 });
  }
}
