// MapLibre style: OpenStreetMap vector tiles drawn like an old atlas page. With an outline,
// everything outside it is covered by hatched paper, with ripple lines along its edge.
// The tiles must use the OpenMapTiles schema (https://openmaptiles.org/schema/).

import { DEFAULT_SOURCES } from "./config.js";

export const DEFAULT_THEME = {
    ink: "#3b2412",
    land: "#ecdcb4",
    outside: "#d8c193",
    accent: "#7a4b2a",
    water: "#b5bfa4",
    waterLine: "#55705f",
    hatch: "#5e4124",
    reliefShadow: "#5e4124",
    peak: "#5e4124",
    wood: "#c9bf8c",
    grass: "#e2d2a2",
    rock: "#efe3c4",
    park: "#c4bb88",
    town: "#d3ad7e",
    reliefHighlight: "#fff6dc",
    reliefAccent: "#7c5b36",
    roadMinor: "#a7825a",
    path: "#8c6a45",
    roadSecondary: "#9b6d40",
    roadMain: "#8b5a2b",
    railway: "#5a3d22",
    building: "#c59f72",
    buildingLine: "#8b6440",
    marker: "#7d0c0c",
    markerFill: "#e9d6ab",
    markerLine: "#2a1a08",
    cluster: "#7d0c0c",
    clusterBorder: "#d9b886",
    clusterText: "#f6e7c4",
};

// places this close to the outline count as inside it
const COAST_METERS = 5000;

const FONT = ["Noto Sans Regular"];
const FONT_BOLD = ["Noto Sans Bold"];
const FONT_ITALIC = ["Noto Sans Italic"];

const signedArea = (ring) => ring.slice(1).reduce((sum, [x, y], i) => sum + ring[i][0] * y - x * ring[i][1], 0);
const wind = (ring, counterClockwise) => ((signedArea(ring) > 0) === counterClockwise ? ring : [...ring].reverse());

// Feature, FeatureCollection or geometry (Polygon / MultiPolygon) -> one MultiPolygon with outer
// rings counter-clockwise and holes clockwise: the mask and the ripple lines depend on it
export function normalizeOutline(outline) {
    const polygons = (item) => {
        if (item?.type === "FeatureCollection") return item.features.flatMap(polygons);
        if (item?.type === "Feature") return polygons(item.geometry);
        if (item?.type === "Polygon") return [item.coordinates];
        if (item?.type === "MultiPolygon") return item.coordinates;
        throw new TypeError("outline must be GeoJSON with Polygon or MultiPolygon geometries");
    };
    const coordinates = polygons(outline).map((rings) => rings.map((ring, i) => wind(ring, i === 0)));
    return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates } };
}

// the whole world minus the (normalized) outline; holes of the outline are covered too
export function createMask(shape) {
    const world = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
    const outer = shape.geometry.coordinates.map(([ring]) => [...ring].reverse());
    const holes = shape.geometry.coordinates.flatMap(([, ...rings]) => rings.map((ring) => [[...ring].reverse()]));
    return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [[world, ...outer], ...holes] } };
}

// language: "it", "en", "de"... ; null = local names
export function createStyle({ outline = null, mask = true, theme = {}, language = null, sources = {} } = {}) {
    const c = { ...DEFAULT_THEME, ...theme };
    const src = { ...DEFAULT_SOURCES, ...sources };
    const shape = outline ? normalizeOutline(outline) : null;
    const name = language ? ["coalesce", ["get", `name:${language}`], ["get", "name"]] : ["get", "name"];

    const placeLabels = [
        {
            id: "label-villages", type: "symbol", source: "osm", "source-layer": "place", minzoom: 11,
            filter: ["in", ["get", "class"], ["literal", ["village", "hamlet", "suburb"]]],
            layout: { "text-field": name, "text-font": FONT_ITALIC, "text-size": 12 },
            paint: { "text-color": c.accent, "text-halo-color": c.land, "text-halo-width": 1.4 },
        },
        {
            id: "label-towns", type: "symbol", source: "osm", "source-layer": "place", minzoom: 8,
            filter: ["==", ["get", "class"], "town"],
            layout: { "text-field": name, "text-font": FONT, "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 14, 15] },
            paint: { "text-color": c.ink, "text-halo-color": c.land, "text-halo-width": 1.5 },
        },
        {
            // far out only the big cities (rank 1-3), then all of them
            id: "label-cities", type: "symbol", source: "osm", "source-layer": "place", minzoom: 4,
            filter: ["all", ["==", ["get", "class"], "city"],
                ["any", [">=", ["zoom"], 6.5], ["<=", ["coalesce", ["get", "rank"], 99], 3]]],
            layout: {
                "text-field": name, "text-font": FONT_BOLD, "text-letter-spacing": 0.04,
                "text-size": ["interpolate", ["linear"], ["zoom"], 5, ["case", ["<=", ["get", "rank"], 3], 13, 11], 10, 18],
                "symbol-sort-key": ["get", "rank"],
            },
            paint: { "text-color": c.ink, "text-halo-color": c.land, "text-halo-width": 1.8 },
        },
    ];

    return {
        version: 8,
        name: "Antique",
        glyphs: src.glyphs,
        sources: {
            osm: { type: "vector", url: src.tiles, attribution: src.tilesAttribution },
            ...(src.terrain && {
                terrain: {
                    type: "raster-dem", tiles: [src.terrain], encoding: "terrarium", tileSize: 256,
                    maxzoom: src.terrainMaxZoom, attribution: src.terrainAttribution,
                },
            }),
            ...(shape && { outline: { type: "geojson", data: shape } }),
            ...(shape && mask && { mask: { type: "geojson", data: createMask(shape) } }),
        },
        layers: [
            { id: "paper", type: "background", paint: { "background-color": c.land } },

            // ---------- land ----------
            {
                id: "landcover-wood", type: "fill", source: "osm", "source-layer": "landcover",
                filter: ["==", ["get", "class"], "wood"],
                paint: { "fill-color": c.wood, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.35, 10, 0.6] },
            },
            {
                id: "landcover-grass", type: "fill", source: "osm", "source-layer": "landcover",
                filter: ["in", ["get", "class"], ["literal", ["grass", "farmland", "wetland"]]],
                paint: { "fill-color": c.grass, "fill-opacity": 0.5 },
            },
            {
                id: "landcover-rock", type: "fill", source: "osm", "source-layer": "landcover",
                filter: ["in", ["get", "class"], ["literal", ["rock", "ice", "sand"]]],
                paint: { "fill-color": c.rock, "fill-opacity": 0.7 },
            },
            {
                id: "park", type: "fill", source: "osm", "source-layer": "park", minzoom: 8,
                paint: { "fill-color": c.park, "fill-opacity": 0.35 },
            },
            {
                id: "landuse-town", type: "fill", source: "osm", "source-layer": "landuse",
                filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "industrial", "retail", "suburb", "neighbourhood"]]],
                paint: { "fill-color": c.town, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6, 0.45, 12, 0.3] },
            },

            // engraved relief: brown shadows, warm highlights
            ...(src.terrain ? [{
                id: "relief", type: "hillshade", source: "terrain",
                paint: {
                    "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 5, 0.55, 10, 0.4, 14, 0.25],
                    "hillshade-shadow-color": c.reliefShadow,
                    "hillshade-highlight-color": c.reliefHighlight,
                    "hillshade-accent-color": c.reliefAccent,
                    "hillshade-illumination-direction": 315,
                },
            }] : []),

            // ---------- water ----------
            {
                id: "water", type: "fill", source: "osm", "source-layer": "water",
                paint: { "fill-color": c.water, "fill-outline-color": c.waterLine },
            },
            {
                id: "rivers", type: "line", source: "osm", "source-layer": "waterway",
                filter: ["in", ["get", "class"], ["literal", ["river", "canal"]]],
                paint: {
                    "line-color": c.waterLine, "line-opacity": 0.75,
                    "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.4, 10, 1.2, 15, 3],
                },
            },
            {
                id: "streams", type: "line", source: "osm", "source-layer": "waterway", minzoom: 11,
                filter: ["==", ["get", "class"], "stream"],
                paint: { "line-color": c.waterLine, "line-opacity": 0.5, "line-width": 0.6 },
            },

            // ---------- regions (dashed, like old administrative borders) ----------
            {
                id: "regions", type: "line", source: "osm", "source-layer": "boundary",
                filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
                paint: {
                    "line-color": c.accent, "line-opacity": 0.55, "line-dasharray": [3, 2],
                    "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.6, 10, 1.4],
                },
            },

            // ---------- roads: only the main ones far out, all of them up close ----------
            {
                id: "roads-minor", type: "line", source: "osm", "source-layer": "transportation", minzoom: 12,
                filter: ["in", ["get", "class"], ["literal", ["minor", "service", "tertiary"]]],
                layout: { "line-cap": "round", "line-join": "round" },
                paint: { "line-color": c.roadMinor, "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0.5, 17, 5] },
            },
            {
                id: "paths", type: "line", source: "osm", "source-layer": "transportation", minzoom: 13,
                filter: ["in", ["get", "class"], ["literal", ["path", "track"]]],
                paint: { "line-color": c.path, "line-width": 0.8, "line-dasharray": [2, 2] },
            },
            {
                id: "roads-secondary", type: "line", source: "osm", "source-layer": "transportation", minzoom: 9,
                filter: ["==", ["get", "class"], "secondary"],
                layout: { "line-cap": "round", "line-join": "round" },
                paint: { "line-color": c.roadSecondary, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.5, 17, 6] },
            },
            {
                id: "roads-main", type: "line", source: "osm", "source-layer": "transportation", minzoom: 6,
                filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]],
                layout: { "line-cap": "round", "line-join": "round" },
                paint: {
                    "line-color": c.roadMain,
                    "line-opacity": ["interpolate", ["linear"], ["zoom"], 6, 0.45, 9, 0.8],
                    "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.5, 10, 1.4, 17, 8],
                },
            },
            {
                id: "railways", type: "line", source: "osm", "source-layer": "transportation", minzoom: 9,
                filter: ["==", ["get", "class"], "rail"],
                paint: { "line-color": c.railway, "line-opacity": 0.6, "line-width": 1, "line-dasharray": [4, 3] },
            },
            {
                id: "buildings", type: "fill", source: "osm", "source-layer": "building", minzoom: 14,
                paint: { "fill-color": c.building, "fill-outline-color": c.buildingLine, "fill-opacity": 0.75 },
            },

            // ---------- labels of places (the mask covers the ones outside) ----------
            ...placeLabels,

            // ---------- the paper over the rest of the world ----------
            ...(shape && mask ? [
                { id: "mask-paper", type: "fill", source: "mask", paint: { "fill-color": c.outside, "fill-opacity": 0.92 } },
                { id: "mask-hatch", type: "fill", source: "mask", paint: { "fill-pattern": "hatch", "fill-opacity": 0.5 } },
            ] : []),

            // ripple lines along the coast, outside the outline (negative offset = outside of a
            // counter-clockwise ring), each one fainter than the previous
            ...(shape ? [5, 10, 16] : []).map((offset, i) => ({
                id: `coast-ripple-${i}`, type: "line", source: "outline",
                paint: {
                    "line-color": c.waterLine, "line-width": 0.8, "line-offset": -offset,
                    "line-opacity": ["interpolate", ["linear"], ["zoom"], 4, 0.55 - i * 0.15, 9, 0.35 - i * 0.1, 12, 0],
                },
            })),
            // the coastline / border: soft shade + crisp ink line
            ...(shape ? [
                {
                    id: "outline-shade", type: "line", source: "outline",
                    paint: { "line-color": c.accent, "line-opacity": 0.35, "line-width": 7, "line-blur": 6 },
                },
                {
                    id: "outline-line", type: "line", source: "outline",
                    layout: { "line-join": "round" },
                    paint: { "line-color": c.ink, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1, 10, 1.8] },
                },
            ] : []),

            // cities and towns of the outline again, over the mask: without this, the names on the coast
            // are cut where they cross it. MapLibre hides the copy underneath (they collide).
            // The outline is simplified, so some coastal cities fall just outside it: hence the distance.
            ...(shape && mask ? placeLabels.filter(({ id }) => id !== "label-villages").map((layer) => ({
                ...layer, id: `${layer.id}-inside`,
                filter: ["all", layer.filter, ["any", ["within", shape], ["<", ["distance", shape], COAST_METERS]]],
            })) : []),

            // ---------- labels drawn over the paper: regions, seas, peaks ----------
            {
                id: "label-regions", type: "symbol", source: "osm", "source-layer": "place", minzoom: 5.5, maxzoom: 9,
                filter: ["==", ["get", "class"], "state"],
                layout: {
                    "text-field": name, "text-font": FONT_ITALIC, "text-transform": "uppercase",
                    "text-letter-spacing": 0.3, "text-size": ["interpolate", ["linear"], ["zoom"], 5.5, 10, 8, 14],
                    "text-max-width": 8,
                },
                paint: { "text-color": c.accent, "text-opacity": 0.8, "text-halo-color": c.land, "text-halo-width": 1 },
            },
            {
                id: "label-seas", type: "symbol", source: "osm", "source-layer": "water_name",
                filter: ["in", ["get", "class"], ["literal", ["sea", "ocean", "bay", "strait"]]],
                layout: {
                    "text-field": name, "text-font": FONT_ITALIC, "text-letter-spacing": 0.35,
                    "text-size": ["interpolate", ["linear"], ["zoom"], 4, 12, 9, 18], "text-max-width": 6,
                },
                paint: { "text-color": c.waterLine, "text-halo-color": c.outside, "text-halo-width": 1 },
            },
            {
                id: "label-lakes", type: "symbol", source: "osm", "source-layer": "water_name", minzoom: 8,
                filter: ["==", ["get", "class"], "lake"],
                layout: { "text-field": name, "text-font": FONT_ITALIC, "text-size": 12, "text-letter-spacing": 0.1 },
                paint: { "text-color": c.waterLine, "text-halo-color": c.water, "text-halo-width": 1 },
            },
            {
                id: "label-peaks", type: "symbol", source: "osm", "source-layer": "mountain_peak", minzoom: 10,
                filter: ["has", "name"],
                layout: {
                    "text-field": ["concat", "▲ ", name], "text-font": FONT_ITALIC, "text-size": 11,
                    "text-anchor": "top", "text-max-width": 8,
                },
                paint: { "text-color": c.peak, "text-halo-color": c.land, "text-halo-width": 1.2 },
            },
        ],
    };
}
