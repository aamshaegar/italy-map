# Italy map

A customizable, antique-style interactive map of Italy, built on [MapLibre GL](https://maplibre.org/).
Use it with plain JavaScript or any framework; a React component is included. You can replace the markers,
popups, colours, label language, map data services and even the outline.

**[Try it in your browser](https://aamshaegar.github.io/italy-map/)**: change the options, add markers and copy the code.

![The demo: options on the left, and the antique-style map of Italy with three sample markers](https://raw.githubusercontent.com/aamshaegar/italy-map/main/docs/map.jpg)

## Run the demo

Needs Node.js 20 or newer.

```bash
npm install
npm start         # http://localhost:4173
```

## Install

```bash
npm install italy-map maplibre-gl
```

### From GitHub Packages

The same package is also on GitHub Packages, as `@aamshaegar/italy-map`. GitHub asks for a token even for public
packages: create a personal access token (classic) with the `read:packages` scope and put it in the
`GITHUB_TOKEN` environment variable. Never commit the token itself. Then add this `.npmrc` to your project:

```ini
@aamshaegar:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Install it under the name `italy-map`, so the examples below work unchanged:

```bash
npm install italy-map@npm:@aamshaegar/italy-map maplibre-gl
```

## Plain JavaScript

With a bundler that supports CSS imports:

```js
import "maplibre-gl/dist/maplibre-gl.css";
import "italy-map/styles.css";
import { createItalyMap } from "italy-map";

// the element needs a height
createItalyMap(document.getElementById("map"), {
    markers: [{ id: 1, label: "Rome", description: "Hello!", coordinates: [12.5, 41.9] }],
});
```

The map runs in the browser (it needs WebGL). In apps rendered on the server, create it in the browser only,
with `await import("italy-map")`. The React component already does this.

With some bundlers, MapLibre cannot find its web worker and the map stays empty. If so, copy
`node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs` to your public files and pass its address as `workerUrl`.
Copy it again whenever you update MapLibre.

## React

```jsx
import "maplibre-gl/dist/maplibre-gl.css";
import "italy-map/styles.css";
import ItalyMap from "italy-map/react";

<ItalyMap style={{ height: 600 }} markers={markers}
    selectedId={selectedId} onSelect={setSelectedId} onReady={(italyMap) => {}} />
```

It takes the options below, plus `className`, `style`, `selectedId` and `onReady`. `markers`, `selectedId` and
the callbacks can change at any time. The other options are read once: change `key` to recreate the map. Keep
`markers` in state or `useMemo`, so the list is not rebuilt on every render.
`italy-map/compass` is an optional decorative compass, also in React.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `outline` | Italy | `null` for none, or GeoJSON `Polygon` / `MultiPolygon` (geometry, `Feature` or `FeatureCollection`) to highlight |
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

## Development

| Command | What it does |
| --- | --- |
| `npm start` | Demo, rebuilt when a file changes (reload the page) |
| `npm run build` | Builds the package in `dist/` |
| `npm run build:demo` | Builds the demo site in `site/`. GitHub Actions publishes it on GitHub Pages at every push to `main` |
| `npm pack` | Builds it and creates the `.tgz` file that npm would publish |

To publish a new version on GitHub Packages, run `npm version patch` and then `git push --follow-tags`:
GitHub Actions does the rest. On npmjs.com, run `npm publish`.

## Data and credits

- Outline: [Natural Earth](https://www.naturalearthdata.com/) 1:10m, public domain
- Default map data: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors,
  [OpenMapTiles](https://www.openmaptiles.org/) schema, tiles and fonts from [OpenFreeMap](https://openfreemap.org/)
- Default relief: [Mapzen terrain tiles on AWS](https://registry.opendata.aws/terrain-tiles/)

These services are used online while the map is open. Keep their credits visible; if you change `sources`,
update the credits too.

## License

[MIT](LICENSE) for the code. Map data and services keep their own terms: see the credits above.
