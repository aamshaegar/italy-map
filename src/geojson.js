// markers -> GeoJSON for the map source
export function toFeatureCollection(markers, defaultColor) {
    return {
        type: "FeatureCollection",
        features: markers.map(({ id, label = "", color, coordinates }) => ({
            type: "Feature",
            properties: { id, label, icon: `pin-${color || defaultColor}` },
            geometry: { type: "Point", coordinates },
        })),
    };
}
