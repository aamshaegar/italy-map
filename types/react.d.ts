import type { CSSProperties, ReactElement } from "react";
import type { ItalyMapController, ItalyMapOptions, MarkerId } from "./index.js";

export interface ItalyMapProps extends ItalyMapOptions {
    className?: string;
    style?: CSSProperties;
    selectedId?: MarkerId | null;
    onReady?: (italyMap: ItalyMapController) => void;
}

export default function ItalyMap(props: ItalyMapProps): ReactElement;
