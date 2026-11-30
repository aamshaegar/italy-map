// Images drawn on a canvas when the style first needs them (no files to load):
//  - "hatch": diagonal strokes outside the outline;
//  - "pin-<CSS colour>": a marker, e.g. "pin-#7d0c0c".

const PIXEL_RATIO = 2;

function canvas(width, height) {
    const el = document.createElement("canvas");
    el.width = width * PIXEL_RATIO;
    el.height = height * PIXEL_RATIO;
    const ctx = el.getContext("2d");
    ctx.scale(PIXEL_RATIO, PIXEL_RATIO);
    return { el, ctx };
}

const toImage = ({ el, ctx }) => ctx.getImageData(0, 0, el.width, el.height);

function hatch(theme) {
    const size = 14;
    const c = canvas(size, size);
    c.ctx.strokeStyle = theme.hatch;
    c.ctx.globalAlpha = 0.55;
    c.ctx.lineWidth = 0.7;
    c.ctx.beginPath();
    // one stroke across the tile + the two corner pieces, so the tiles join seamlessly
    for (const offset of [-size, 0, size]) {
        c.ctx.moveTo(offset, size);
        c.ctx.lineTo(offset + size, 0);
    }
    c.ctx.stroke();
    return toImage(c);
}

const PIN_PATH = "M12 1C6 1 1.5 5.5 1.5 11.3 1.5 19 12 31 12 31s10.5-12 10.5-19.7C22.5 5.5 18 1 12 1Z";

function pin(color, theme) {
    const c = canvas(26, 34);
    const { ctx } = c;
    ctx.translate(1, 1);
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    const shape = new Path2D(PIN_PATH);
    ctx.fillStyle = theme.markerFill;
    ctx.fill(shape);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = theme.markerLine;
    ctx.lineWidth = 1.5;
    ctx.stroke(shape);
    ctx.beginPath();
    ctx.arc(12, 11.5, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    return toImage(c);
}

// id -> ImageData, or null when the id is not one of ours
export function makeImage(id, theme) {
    if (id === "hatch") return hatch(theme);
    if (id.startsWith("pin-")) return pin(id.slice(4), theme);
    return null;
}

export const IMAGE_PIXEL_RATIO = PIXEL_RATIO;
