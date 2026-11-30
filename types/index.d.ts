import type { LngLatBoundsLike, Map, MapOptions, StyleSpecification } from "maplibre-gl";

export type LngLat = [longitude: number, latitude: number];
export type BBox = [west: number, south: number, east: number, north: number];
export type MarkerId = string | number;

export interface MapMarker {
    /** Unique */
    id: MarkerId;
    coordinates: LngLat;
    label?: string;
    description?: string;
    /** Any CSS colour */
    color?: string;
    [field: string]: unknown;
}

export interface MapSources {
    tiles: string;
    tilesAttribution: string;
    glyphs: string;
    /** null = no relief */
    terrain: string | null;
    terrainMaxZoom: number;
    terrainAttribution: string;
}

export interface StyleOptions {
    /** GeoJSON Polygon / MultiPolygon: geometry, Feature or FeatureCollection. null = no outline */
    outline?: object | null;
    mask?: boolean;
    theme?: Record<string, string>;
    language?: string | null;
    sources?: Partial<MapSources>;
}

export interface ItalyMapOptions extends StyleOptions {
    bounds?: LngLatBoundsLike;
    maxBounds?: LngLatBoundsLike | null;
    minZoom?: number;
    maxZoom?: number;
    padding?: number;
    markers?: MapMarker[];
    cluster?: boolean;
    paper?: boolean;
    renderPopup?: ((marker: MapMarker) => Node | string | null | undefined) | null;
    workerUrl?: string;
    mapOptions?: Partial<Omit<MapOptions, "container" | "style">>;
    onSelect?: (id: MarkerId | null) => void;
    onViewChange?: (bounds: BBox) => void;
    onLoad?: () => void;
    onError?: (error: Error) => void;
}

export interface ItalyMapController {
    map: Map;
    select(id: MarkerId | null): void;
    setMarkers(markers: MapMarker[]): void;
    flyTo(coordinates: LngLat, zoom?: number): void;
    showPlace(place: { center: LngLat; name?: string; bbox?: BBox }): void;
    clearPlace(): void;
    destroy(): void;
}

export function createItalyMap(container: HTMLElement, options?: ItalyMapOptions): ItalyMapController;
/** Only the MapLibre style. Unlike createItalyMap(), it has no outline unless you pass one. */
export function createStyle(options?: StyleOptions): StyleSpecification;

export const italyOutline: object;
export const DEFAULT_THEME: Record<string, string>;
export const DEFAULT_SOURCES: MapSources;
export const DEFAULT_BOUNDS: [LngLat, LngLat];
export const DEFAULT_MAX_BOUNDS: [LngLat, LngLat];
export const DEFAULT_MIN_ZOOM: number;
export const DEFAULT_MAX_ZOOM: number;
