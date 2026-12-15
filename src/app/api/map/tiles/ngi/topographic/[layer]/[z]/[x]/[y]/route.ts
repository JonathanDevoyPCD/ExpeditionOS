import { NextResponse, type NextRequest } from "next/server";
import { resolveNgiTopographicTile } from "@/lib/ngiTiles.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ layer: string; z: string; x: string; y: string }> },
) {
  const values = await params;
  const zoom = Number(values.z);
  const x = Number(values.x);
  const y = Number(values.y);
  const tile = resolveNgiTopographicTile(values.layer, zoom, x, y);
  if (tile.status === 400) {
    return NextResponse.json({ error: "Invalid NGI topographic tile request." }, { status: 400 });
  }
  if (tile.status === 404) {
    return NextResponse.json({ error: "NGI topographic tiles are available only within the mapped coverage area." }, { status: 404 });
  }

  try {
    const upstream = await fetch(tile.url, {
      headers: { Accept: "image/png" },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const contentType = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !contentType.toLowerCase().startsWith("image/png")) {
      return NextResponse.json({ error: `NGI topographic tile service returned ${upstream.status || "an invalid response"}.` }, { status: 502 });
    }

    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.warn("NGI topographic tile request failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "NGI topographic tiles are temporarily unavailable." }, { status: 502 });
  }
}
