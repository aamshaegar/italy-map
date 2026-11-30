"use client";

// Optional React wrapper of createItalyMap(). `markers`, `selectedId` and the callbacks can change
// at any time; the other options are read once, when the map is created (change `key` to recreate it).
// onReady receives the object returned by createItalyMap().

import { useEffect, useRef } from "react";

const NO_MARKERS = [];

export default function ItalyMap({ className, style, markers = NO_MARKERS, selectedId = null, onReady, ...options }) {
    const containerRef = useRef(null);
    const controllerRef = useRef(null);
    const latest = useRef(null);

    // before the other effects, so they always see the latest props
    useEffect(() => { latest.current = { ...options, markers, selectedId, onReady }; });

    useEffect(() => {
        let cancelled = false;
        // browser only: MapLibre is not loaded during server rendering
        import("./createItalyMap.js").then(({ createItalyMap }) => {
            if (cancelled) return;
            const now = latest.current;
            const controller = createItalyMap(containerRef.current, {
                ...now,
                renderPopup: now.renderPopup === undefined ? undefined
                    : (marker) => latest.current.renderPopup?.(marker),
                onSelect: (id) => latest.current.onSelect?.(id),
                onViewChange: (bounds) => latest.current.onViewChange?.(bounds),
                onLoad: () => latest.current.onLoad?.(),
                onError: (error) => (latest.current.onError ?? console.error)(error),
            });
            controllerRef.current = controller;
            controller.select(now.selectedId);
            now.onReady?.(controller);
        }).catch((error) => {
            if (!cancelled) (latest.current.onError ?? console.error)(error);
        });
        return () => {
            cancelled = true;
            controllerRef.current?.destroy();
            controllerRef.current = null;
        };
    }, []);

    // selection first: when both change, setMarkers() must not see the old selection as removed
    useEffect(() => { controllerRef.current?.select(selectedId); }, [selectedId]);
    useEffect(() => { controllerRef.current?.setMarkers(markers); }, [markers]);

    return <div ref={containerRef} className={className} style={style} />;
}
