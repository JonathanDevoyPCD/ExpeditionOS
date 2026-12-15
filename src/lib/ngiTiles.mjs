const NGI_TILE_ORIGIN = "https://htonl.dev.openstreetmap.org/ngi-tiles/tiles";
const NGI_BOUNDS = { west: 16.2, east: 33.1, south: -35.2, north: -21.9 };
const ZOOM_RANGE_BY_LAYER = { "50k": { min: 4, max: 15 } };

function isTileInsideCoverage(x, y, zoom) {
  const tileCount = 2 ** zoom;
  const west = (x / tileCount) * 360 - 180;
  const east = ((x + 1) / tileCount) * 360 - 180;
  const latitudeAt = (tileY) => Math.atan(Math.sinh(Math.PI * (1 - 2 * tileY / tileCount))) * 180 / Math.PI;
  const north = latitudeAt(y);
  const south = latitudeAt(y + 1);
  return east > NGI_BOUNDS.west && west < NGI_BOUNDS.east && north > NGI_BOUNDS.south && south < NGI_BOUNDS.north;
}

export function resolveNgiTopographicTile(layer, zoom, x, y) {
  const zoomRange = ZOOM_RANGE_BY_LAYER[layer];
  if (
    !zoomRange ||
    ![zoom, x, y].every(Number.isSafeInteger) ||
    zoom < zoomRange.min ||
    zoom > zoomRange.max ||
    x < 0 ||
    y < 0 ||
    x >= 2 ** zoom ||
    y >= 2 ** zoom
  ) return { status: 400 };

  if (!isTileInsideCoverage(x, y, zoom)) return { status: 404 };

  const tmsY = 2 ** zoom - 1 - y;
  return {
    status: 200,
    url: `${NGI_TILE_ORIGIN}/${layer}/${zoom}/${x}/${tmsY}.png`,
  };
}
