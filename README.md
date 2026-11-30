# Italy map

A customizable, antique-style interactive map of Italy, built on [MapLibre GL](https://maplibre.org/).
Use it with plain JavaScript or any framework; a React component is included. You can replace the markers,
popups, colours, label language, map data services and even the outline.

![Antique-style map of Italy with three sample markers and an open popup](docs/map.jpg)

## Demo

Needs Node.js and Python 3.

```bash
npm install
npm run demo      # http://localhost:4173/demo/
```

## Install

The package is not on npm. Install it from GitHub, together with MapLibre:

```bash
npm install github:aamshaegar/italy-map maplibre-gl
```

## Plain JavaScript

This example uses a bundler that supports CSS and JSON imports. `demo/index.html` works without one.

```js
import "maplibre-gl/dist/maplibre-gl.css";
import "italy-map/styles.css";
import { createItalyMap } from "italy-map";
import outline from "italy-map/italy-outline.json";

const italyMap = createItalyMap(document.getElementById("map"), {   // the element needs a height
    outline,
    language: "en",
    markers: [{ id: 1, label: "Rome", description: "Hello!", color: "#3e5a4a", coordinates: [12.5, 41.9] }],
    onSelect: (id) => console.log(id),
});
```

With some bundlers, MapLibre cannot find its web worker. If so, serve
`maplibre-gl/dist/maplibre-gl-worker.mjs` from your site and pass its address as `workerUrl`.
It must come from the installed MapLibre version.

## React

```jsx
import "maplibre-gl/dist/maplibre-gl.css";
import "italy-map/styles.css";
import ItalyMap from "italy-map/react";
import outline from "italy-map/italy-outline.json";

<ItalyMap style={{ height: 600 }} outline={outline} markers={markers}
    selectedId={selectedId} onSelect={setSelectedId} onReady={(italyMap) => {}} />
```

It takes the options below, plus `className`, `style`, `selectedId` and `onReady`. `markers`, `selectedId` and
the callbacks can change at any time. The other options are read once: change `key` to recreate the map. Keep
`markers` in state or `useMemo`, so the list is not rebuilt on every render.
The component is JSX source, so your build must compile it (in Next.js: `transpilePackages: ["italy-map"]`).
`italy-map/compass` is an optional decorative compass, also in React.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `outline` | `null` | GeoJSON `Polygon` / `MultiPolygon` (geometry, `Feature` or `FeatureCollection`) to highlight |
| `mask` | `true` | Cover everything outside the outline |
| `markers` | `[]` | `{ id, coordinates: [lng, lat], label?, description?, color? }`, plus any fields of your own. `id`: unique string or number |
| `cluster` | `true` | Group nearby markers |
| `renderPopup(marker)` | label and description | Return a DOM node, a string (shown as plain text) or `null` for no popup. Pass `null` as the option to turn popups off |
| `theme` | `DEFAULT_THEME` | Map colours to replace; names are in `src/style.js` |
| `language` | `null` | Label language, such as `"en"` or `"it"`; `null` = local names |
| `sources` | `DEFAULT_SOURCES` | Tiles, fonts, relief and their credits; see `src/config.js`. `terrain: null` turns relief off |
| `bounds`, `maxBounds` | Italy, and the area around it | `[[west, south], [east, north]]`: the first view, and the limit for moving the map |
| `minZoom`, `maxZoom`, `padding` | `3.5`, `17`, `24` | Zoom limits, and the space around the first view in pixels |
| `paper` | `true` | Paper texture over the map |
| `workerUrl` | – | Address of MapLibre's web worker |
| `mapOptions` | `{}` | Other MapLibre `Map` options (except `container` and `style`) |
| `onSelect(id)` | – | The selection changed on the map, or its marker was removed; `null` = nothing selected |
| `onViewChange(bounds)` | – | The visible area changed: `[west, south, east, north]` |
| `onLoad()`, `onError(error)` | –, log to the console | The map loaded, or something failed |

Frame and popup colours and the title font are CSS variables (`--italy-map-*`, in `src/italy-map.css`).

### Another area

Pass its `outline`, `bounds` and `maxBounds`. Outlines that cross the 180° meridian are not supported with `mask`.

## Methods

`createItalyMap()` returns:

- `setMarkers(markers)`
- `select(id)`: `null` deselects; does not call `onSelect`
- `flyTo([lng, lat], zoom?)`
- `showPlace({ center, name?, bbox? })` and `clearPlace()`: a temporary pulsing dot
- `destroy()`: removes the map
- `map`: the MapLibre map, for everything else

## Data and credits

- Outline: [Natural Earth](https://www.naturalearthdata.com/) 1:10m, public domain
- Default map data: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors,
  [OpenMapTiles](https://www.openmaptiles.org/) schema, tiles and fonts from [OpenFreeMap](https://openfreemap.org/)
- Default relief: [Mapzen terrain tiles on AWS](https://registry.opendata.aws/terrain-tiles/)

These services are used online while the map is open. Keep their credits visible; if you change `sources`,
update the credits too.
