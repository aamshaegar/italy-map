// Defaults of createItalyMap(). Every value can be replaced with an option (see the README).

const link = (url, text) => `<a href="${url}" target="_blank" rel="noreferrer">${text}</a>`;

export const DEFAULT_SOURCES = {
    // vector tiles in the OpenMapTiles schema
    tiles: "https://tiles.openfreemap.org/planet",
    tilesAttribution: [
        link("https://openfreemap.org", "OpenFreeMap"),
        `© ${link("https://www.openmaptiles.org/", "OpenMapTiles")}`,
        `© ${link("https://www.openstreetmap.org/copyright", "OpenStreetMap")}`,
    ].join(" · "),
    // label fonts: must include Noto Sans Regular, Bold and Italic
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    // elevation tiles (Terrarium PNG); null = no relief
    terrain: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
    terrainMaxZoom: 12,
    terrainAttribution: link("https://registry.opendata.aws/terrain-tiles/", "Mapzen / AWS"),
};

// [[west, south], [east, north]]
export const DEFAULT_BOUNDS = [[6.6, 35.45], [18.55, 47.1]];
// wide enough to fit the whole country on landscape screens
export const DEFAULT_MAX_BOUNDS = [[-14, 30], [39, 52]];
export const DEFAULT_MIN_ZOOM = 3.5;
export const DEFAULT_MAX_ZOOM = 17;
