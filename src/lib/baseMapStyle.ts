import type { Map as MapLibreMap, VisibilitySpecification } from "maplibre-gl";
import type { BaseMapLayer } from "@/types/baseMap";

export const BASE_MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const NGI_BOUNDS: [number, number, number, number] = [16.2, -35.2, 33.1, -21.9];
const NGI_ATTRIBUTION = "State Copyright © Chief Directorate: National Geo-spatial Information (NGI)";
const ALTERNATIVE_BASE_LAYER_IDS = [
  "base-topographic",
  "base-google-terrain",
  "base-google-satellite",
  "base-ngi-topographic-250k",
  "base-ngi-topographic-50k",
  "base-ngi-aerial",
] as const;
const libertyLayerVisibility = new WeakMap<MapLibreMap, Map<string, VisibilitySpecification | undefined>>();

export function installAlternativeBaseLayers(map: MapLibreMap) {
  if (libertyLayerVisibility.has(map)) return;

  libertyLayerVisibility.set(map, new Map(
    map.getStyle().layers.map((layer) => [layer.id, layer.layout?.visibility]),
  ));
  const firstSymbolLayerId = map.getStyle().layers.find((layer) => layer.type === "symbol")?.id;
  const addRasterLayer = (layer: Parameters<typeof map.addLayer>[0]) => {
    if (firstSymbolLayerId) map.addLayer(layer, firstSymbolLayerId);
    else map.addLayer(layer);
  };

  map.addSource("topographic", {
    type: "raster",
    tiles: ["https://tile.opentopomap.org/{z}/{x}/{y}.png"],
    tileSize: 256,
    maxzoom: 17,
    attribution: "Map data © OpenStreetMap contributors, SRTM | Map style © OpenTopoMap (CC-BY-SA)",
  });
  map.addSource("google-terrain", {
    type: "raster",
    tiles: ["/api/map/tiles/google/terrain/{z}/{x}/{y}"],
    tileSize: 256,
    maxzoom: 22,
    attribution: "© Google",
  });
  map.addSource("google-satellite", {
    type: "raster",
    tiles: ["/api/map/tiles/google/satellite/{z}/{x}/{y}"],
    tileSize: 256,
    maxzoom: 22,
    attribution: "© Google",
  });
  map.addSource("ngi-topographic-250k", {
    type: "raster",
    tiles: ["/api/map/tiles/ngi/topographic/250k/{z}/{x}/{y}"],
    tileSize: 256,
    maxzoom: 12,
    bounds: NGI_BOUNDS,
    attribution: NGI_ATTRIBUTION,
  });
  map.addSource("ngi-topographic-50k", {
    type: "raster",
    tiles: ["/api/map/tiles/ngi/topographic/50k/{z}/{x}/{y}"],
    tileSize: 256,
    maxzoom: 15,
    bounds: NGI_BOUNDS,
    attribution: NGI_ATTRIBUTION,
  });
  map.addSource("ngi-aerial", {
    type: "raster",
    tiles: ["https://aerial.openstreetmap.org.za/layer/ngi-aerial/{z}/{x}/{y}.png"],
    tileSize: 256,
    maxzoom: 15,
    bounds: NGI_BOUNDS,
    attribution: NGI_ATTRIBUTION,
  });

  addRasterLayer({ id: "base-topographic", type: "raster", source: "topographic", layout: { visibility: "none" } });
  addRasterLayer({ id: "base-google-terrain", type: "raster", source: "google-terrain", layout: { visibility: "none" } });
  addRasterLayer({ id: "base-google-satellite", type: "raster", source: "google-satellite", layout: { visibility: "none" } });
  addRasterLayer({ id: "base-ngi-topographic-250k", type: "raster", source: "ngi-topographic-250k", minzoom: 0, maxzoom: 13, layout: { visibility: "none" } });
  addRasterLayer({ id: "base-ngi-topographic-50k", type: "raster", source: "ngi-topographic-50k", minzoom: 13, maxzoom: 24, layout: { visibility: "none" } });
  addRasterLayer({ id: "base-ngi-aerial", type: "raster", source: "ngi-aerial", layout: { visibility: "none" }, paint: { "raster-opacity": 0 } });
}

export function isGoogleBaseLayer(layer: BaseMapLayer, googleAvailable: boolean) {
  return googleAvailable && layer === "terrain";
}

export function applyBaseMapLayer(map: MapLibreMap, layer: BaseMapLayer, googleAvailable: boolean, blend = 0) {
  installAlternativeBaseLayers(map);

  const isNgiLayer = layer === "topographic" || layer === "satellite";
  const target = layer === "terrain"
    ? googleAvailable ? "base-google-terrain" : "base-topographic"
      : null;

  for (const [id, visibility] of libertyLayerVisibility.get(map) ?? []) {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", target && !isNgiLayer ? "none" : visibility ?? "visible");
  }
  for (const id of ALTERNATIVE_BASE_LAYER_IDS) {
    const ngiVisible = isNgiLayer && (id === "base-ngi-topographic-250k" || id === "base-ngi-topographic-50k" || (id === "base-ngi-aerial" && blend > 0));
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", id === target || ngiVisible ? "visible" : "none");
  }
  if (map.getLayer("base-ngi-aerial")) map.setPaintProperty("base-ngi-aerial", "raster-opacity", Math.max(0, Math.min(100, blend)) / 100);
  map.setProjection({ type: layer === "global" ? "globe" : "mercator" });
}
