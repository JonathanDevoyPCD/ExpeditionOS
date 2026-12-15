export type NgiTileResolution =
  | { status: 200; url: string }
  | { status: 400 }
  | { status: 404 };

export function resolveNgiTopographicTile(layer: string, zoom: number, x: number, y: number): NgiTileResolution;
