import "maplibre-gl/dist/maplibre-gl.css";
import "../src/italy-map.css";
import "./demo.css";
import { createItalyMap } from "../src/index.js";

const THEMES = {
    parchment: {},
    blue: { land: "#e3ebf2", outside: "#a9bccd", water: "#8fb0c9", waterLine: "#3f6480", ink: "#1f3347", accent: "#49657d", hatch: "#49657d", marker: "#b3402a", cluster: "#1f4e79" },
    green: { land: "#e4ead2", outside: "#b3c09a", water: "#9fc0b4", waterLine: "#3f6b5c", ink: "#26351f", accent: "#556b3f", hatch: "#556b3f", marker: "#a34a1f", cluster: "#2f5a34" },
};
const SAMPLE = [
    { id: 1, label: "Point A", description: "A sample marker.", color: "#3e5a4a", coordinates: [9.19, 45.46] },
    { id: 2, label: "Point B", description: "Another sample marker.", coordinates: [12.5, 41.9] },
    { id: 3, label: "Point C", color: "royalblue", coordinates: [13.36, 38.12] },
];

const form = document.getElementById("controls");
const code = document.getElementById("code");
const copyButton = document.getElementById("copy");
const fields = form.elements;
let markers = SAMPLE;
let nextId = SAMPLE.length + 1;
let italyMap = null;

// only what differs from the defaults, so the code shown stays short
function options() {
    const theme = THEMES[fields.theme.value];
    return {
        ...(fields.language.value && { language: fields.language.value }),
        ...(Object.keys(theme).length && { theme }),
        ...(!fields.mask.checked && { mask: false }),
        ...(!fields.relief.checked && { sources: { terrain: null } }),
        ...(!fields.paper.checked && { paper: false }),
        markers,
    };
}

function showCode() {
    code.textContent = [
        'import "maplibre-gl/dist/maplibre-gl.css";',
        'import "italy-map/styles.css";',
        'import { createItalyMap } from "italy-map";',
        "",
        `createItalyMap(document.getElementById("map"), ${JSON.stringify(options(), null, 2)});`,
    ].join("\n");
}

function addMarker({ point, lngLat }) {
    if (!fields.add.checked) return;
    // a click on a marker or a group opens it
    const layers = ["marker-pins", "marker-clusters"].filter((id) => italyMap.map.getLayer(id));
    if (!layers.length || italyMap.map.queryRenderedFeatures(point, { layers }).length) return;
    const id = nextId++;
    markers = [...markers, {
        id,
        label: fields.label.value.trim() || `Marker ${id}`,
        coordinates: [Number(lngLat.lng.toFixed(4)), Number(lngLat.lat.toFixed(4))],
    }];
    fields.label.value = "";
    italyMap.setMarkers(markers);
    showCode();
}

// most options are read when the map is created: create it again, in the same position
function render(keepView = true) {
    const view = keepView && italyMap ? { center: italyMap.map.getCenter(), zoom: italyMap.map.getZoom() } : null;
    italyMap?.destroy();
    document.title = "Italy map";
    italyMap = createItalyMap(document.getElementById("map"), {
        ...options(),
        workerUrl: new URL("build/maplibre-gl-worker.mjs", document.baseURI).href,
    });
    if (view) italyMap.map.jumpTo(view);
    italyMap.map.on("click", addMarker);
    italyMap.map.once("idle", () => { document.title = "Italy map · Try it"; });
    window.italyMap = italyMap;     // to try the API in the browser console
    showCode();
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("change", ({ target }) => {
    if (!["add", "label"].includes(target.name)) render();
});
document.getElementById("reset-button").addEventListener("click", () => {
    form.reset();
    markers = SAMPLE;
    nextId = SAMPLE.length + 1;
    render(false);
});
copyButton.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(code.textContent);
        copyButton.textContent = "Copied!";
    } catch {
        copyButton.textContent = "Copy failed: select the code";
    }
    setTimeout(() => { copyButton.textContent = "Copy code"; }, 2000);
});

render(false);
