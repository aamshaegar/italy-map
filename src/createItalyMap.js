// Interactive map for any web page, with or without a framework. Browser only. See the README.

import * as maplibregl from "maplibre-gl";
import italyOutline from "../data/italy-outline.json";
import { DEFAULT_BOUNDS, DEFAULT_MAX_BOUNDS, DEFAULT_MAX_ZOOM, DEFAULT_MIN_ZOOM } from "./config.js";
import { toFeatureCollection } from "./geojson.js";
import { IMAGE_PIXEL_RATIO, makeImage } from "./images.js";
import { DEFAULT_THEME, createStyle } from "./style.js";

const PIN_LAYERS = ["marker-pins", "marker-clusters"];

function el(className, text) {
    const node = document.createElement("div");
    node.className = className;
    if (text) node.textContent = text;          // text only: never HTML from the data
    return node;
}

function defaultPopup({ label, description }) {
    if (!label && !description) return null;
    const root = el("italy-map-popup-body");
    if (label) root.append(el("italy-map-popup-title", label));
    if (description) root.append(el("italy-map-popup-text", description));
    return root;
}

export function createItalyMap(container, {
    outline = italyOutline, mask = true, theme = {}, language = null, sources = {},
    bounds = DEFAULT_BOUNDS, maxBounds = DEFAULT_MAX_BOUNDS, minZoom = DEFAULT_MIN_ZOOM, maxZoom = DEFAULT_MAX_ZOOM,
    padding = 24, markers = [], cluster = true, paper = true, renderPopup = defaultPopup,
    onSelect, onViewChange, onLoad, onError, workerUrl, mapOptions = {},
} = {}) {
    const colors = { ...DEFAULT_THEME, ...theme };
    let current = markers;
    let selectedId = null;
    let loaded = false;
    let popup = null;
    let place = null;

    if (workerUrl) maplibregl.setWorkerUrl(workerUrl);

    const canvas = el("italy-map-canvas");
    container.classList.add("italy-map");
    container.append(canvas);
    const overlay = paper ? el("italy-map-paper") : null;
    if (overlay) container.append(overlay);

    const map = new maplibregl.Map({
        bounds, fitBoundsOptions: { padding }, maxBounds, minZoom, maxZoom,
        renderWorldCopies: false, dragRotate: false, pitchWithRotate: false,
        attributionControl: { compact: true },
        ...mapOptions,
        container: canvas,
        style: createStyle({ outline, mask, theme, language, sources }),
    });
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    map.setMissingStyleImageResolver((id) => {
        if (map.hasImage(id)) return;
        const image = makeImage(id, colors);
        if (image) map.addImage(id, image, { pixelRatio: IMAGE_PIXEL_RATIO });
    });

    const view = () => onViewChange?.(map.getBounds().toArray().flat());

    function highlight() {
        if (!loaded) return;
        map.setLayoutProperty("marker-pins", "icon-size",
            selectedId === null ? 1 : ["case", ["==", ["get", "id"], selectedId], 1.3, 1]);
    }

    function closePopup() {
        // clear the variable BEFORE remove(): remove() fires "close", which must not deselect
        const previous = popup;
        popup = null;
        previous?.remove();
    }

    function showPopup() {
        closePopup();
        const marker = current.find((m) => m.id === selectedId);
        const content = marker && renderPopup?.(marker);
        if (!content) return;
        const next = new maplibregl.Popup({ offset: [0, -34], maxWidth: "18rem", className: "italy-map-popup", focusAfterOpen: false })
            .setLngLat(marker.coordinates);
        if (typeof content === "string") next.setText(content);
        else next.setDOMContent(content);
        next.addTo(map);
        next.on("close", () => {
            if (popup !== next) return;         // closed by us
            popup = null;
            choose(null);
        });
        popup = next;
    }

    function select(id) {
        selectedId = id ?? null;
        highlight();
        showPopup();
    }

    // selection made by the user on the map
    function choose(id) {
        if (id === selectedId) return;
        select(id);
        onSelect?.(id);
    }

    map.on("load", () => {
        map.addSource("markers", {
            type: "geojson", data: toFeatureCollection(current, colors.marker),
            cluster, clusterRadius: 42, clusterMaxZoom: 10,
        });
        map.addLayer({
            id: "marker-clusters", type: "circle", source: "markers", filter: ["has", "point_count"],
            paint: {
                "circle-color": colors.cluster,
                "circle-radius": ["step", ["get", "point_count"], 15, 5, 19, 20, 24],
                "circle-stroke-color": colors.clusterBorder,
                "circle-stroke-width": 2,
            },
        });
        map.addLayer({
            id: "marker-cluster-count", type: "symbol", source: "markers", filter: ["has", "point_count"],
            layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13 },
            paint: { "text-color": colors.clusterText },
        });
        map.addLayer({
            id: "marker-pins", type: "symbol", source: "markers", filter: ["!", ["has", "point_count"]],
            layout: {
                "icon-image": ["get", "icon"], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-size": 1,
                "text-field": ["get", "label"], "text-font": ["Noto Sans Bold"],
                "text-size": ["interpolate", ["linear"], ["zoom"], 7, 11, 14, 13],
                "text-anchor": "top", "text-offset": [0, 0.25], "text-optional": true, "text-max-width": 9,
            },
            paint: { "text-color": colors.ink, "text-halo-color": colors.land, "text-halo-width": 1.6 },
        });
        loaded = true;
        highlight();
        view();
        onLoad?.();
    });

    map.on("click", async (event) => {
        if (!loaded) return;
        const [hit] = map.queryRenderedFeatures(event.point, { layers: PIN_LAYERS });
        if (!hit) return choose(null);
        if (hit.layer.id === "marker-pins") return choose(hit.properties.id);
        try {
            const zoom = await map.getSource("markers").getClusterExpansionZoom(hit.properties.cluster_id);
            map.easeTo({ center: hit.geometry.coordinates, zoom: zoom + 0.3 });
        } catch { /* the markers changed, or the map was removed, meanwhile */ }
    });
    for (const layer of PIN_LAYERS) {
        map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
    }
    map.on("moveend", view);
    map.on("error", (event) => (onError ? onError(event.error) : console.error(event.error)));

    return {
        map,                                    // the MapLibre map, for everything else
        select,                                 // does not call onSelect
        setMarkers(next) {
            current = next;
            if (loaded) map.getSource("markers").setData(toFeatureCollection(current, colors.marker));
            if (selectedId !== null) {
                if (!current.some((m) => m.id === selectedId)) choose(null);
                else showPopup();
            }
        },
        flyTo(coordinates, zoom = Math.max(map.getZoom(), 13)) {
            map.flyTo({ center: coordinates, zoom, essential: true });
        },
        // a pulsing dot; bbox ([west, south, east, north]) is optional
        showPlace({ name = "", center, bbox }) {
            place?.remove();
            const dot = el("italy-map-place");
            dot.title = name;
            place = new maplibregl.Marker({ element: dot }).setLngLat(center).addTo(map);
            if (bbox) map.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 60, maxZoom: 15, essential: true });
            else map.flyTo({ center, zoom: 13, essential: true });
        },
        clearPlace() {
            place?.remove();
            place = null;
        },
        destroy() {
            closePopup();
            place?.remove();
            map.remove();
            canvas.remove();
            overlay?.remove();
            container.classList.remove("italy-map");
        },
    };
}
