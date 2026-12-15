import { NextResponse, type NextRequest } from "next/server";
import { buildBicycleRoute, buildHybridBicycleRoute } from "@/lib/routeProviders";
import { validateRouteBuildBody } from "@/lib/routeRequestValidation.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const validation = validateRouteBuildBody(await request.json());
    if (!validation.success) return NextResponse.json({ error: validation.error }, { status: 400 });
    const { anchors, name, preferences, segments } = validation;

    if (segments) {
      const result = await buildHybridBicycleRoute(
        anchors,
        name,
        "OpenStreetMap routing via Valhalla · elevation via Open-Meteo",
        preferences,
        segments,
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
