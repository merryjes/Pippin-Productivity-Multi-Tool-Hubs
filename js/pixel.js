/* The shared pixel toolkit: palette, outlined shapes, night tint and icons. */
import { ICONS } from "./data.js";

export const INK = "#4a3228";
export const C = { cream: "#fff8ee", white: "#ffffff", pink: "#f7b6c8", rose: "#e8839f", lav: "#cbb8f0", plum: "#9d86cf",
  matcha: "#a9d18e", leaf: "#7fae6a", butter: "#ffe58f", sky: "#a8dcf5", honey: "#d99a5b", wood: "#b8763f", dark: "#8f5731", night: "#2e2a5c" };

function cool(hex) {
  const n = parseInt(hex.slice(1), 16);
  return "#" + [(n >> 16) * .66, ((n >> 8) & 255) * .62, (n & 255) * .8]
    .map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
}

/* Draw onto a w×h canvas. tint=true gives the darker night colours. */
export function sprite(w, h, draw, canvas = document.createElement("canvas"), tint = false) {
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  const R = (x, y, rw, rh, c) => { g.fillStyle = tint ? cool(c) : c; g.fillRect(x, y, rw, rh); };
  /* outlined box with a darker bottom band */
  const B = (x, y, bw, bh, c, low) => { R(x, y, bw, bh, INK); R(x + 1, y + 1, bw - 2, bh - 2, c); if (low) R(x + 1, y + bh - 3, bw - 2, 2, low); };
  /* checkerboard dithering */
  const D = (x, y, dw, dh, c) => { for (let j = 0; j < dh; j++) for (let i = j % 2; i < dw; i += 2) R(x + i, y + j, 1, 1, c); };
  /* outlined pixel ellipse */
  const E = (cx, cy, rx, ry, c, line = true) => {
    const inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        if (inside(x, y)) R(x, y, 1, 1, c);
        else if (line && (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1))) R(x, y, 1, 1, INK);
      }
  };
  draw({ R, B, D, E });
  return canvas;
}

const ICON_COLORS = { "#": INK, r: C.rose, c: C.cream, y: C.butter, g: C.matcha, b: C.sky, l: C.lav, p: C.pink };
export const iconURL = Object.fromEntries(Object.entries(ICONS).map(([name, rows]) => [name,
  sprite(12, 12, ({ R }) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_COLORS[ch]) R(x, y, 1, 1, ICON_COLORS[ch]); }))).toDataURL()
]));
export const icon = name => `<img class="ico" src="${iconURL[name]}" alt="">`;
