/* Pippin: six animated expressions, accessories and reactions. */
import { sprite, INK, C } from "./pixel.js";
import { data } from "./storage.js";
import { emit } from "./ui.js";

export const POSES = ["idle", "waving", "happy", "studying", "excited", "sleeping"];
const FUR = "#ffffff", FOLD = "#eadff2", GOLD = "#f2b824", HEART = "#e0527e";

/* ---------- drawing (48×56 grid) ---------- */
function eyes(R, pose, frame, y) {
  const left = 14, right = 29;
  if (pose === "happy") {                       // big curved smiling eyes  ∩ ∩
    [left - 1, right].forEach(x => { R(x + 1, y, 4, 2, INK); R(x, y + 1, 2, 3, INK); R(x + 4, y + 1, 2, 3, INK); });
  } else if (pose === "excited") {              // wide, sparkling eyes
    [left - 1, right].forEach(x => {
      R(x + 1, y - 2, 4, 8, INK); R(x, y - 1, 6, 6, INK);
      R(x + 1, y - 1, 2, 2, C.white); R(x + 4, y + 3, 1, 1, C.white);
      if (frame % 2) R(x + 3, y + 1, 1, 1, C.white);
    });
  } else if (pose === "studying") {             // focused: brows + eyes looking down
    R(left - 1, y - 2, 3, 1, INK); R(left + 2, y - 1, 3, 1, INK);
    R(right, y - 1, 3, 1, INK); R(right + 3, y - 2, 3, 1, INK);
    [left, right].forEach(x => { R(x, y + 1, 4, 3, INK); R(x + 1, y + 3, 1, 1, C.white); });
  } else if (pose === "idle" && frame % 10 >= 8) {  // blink
    R(left, y + 2, 4, 1, INK); R(right, y + 2, 4, 1, INK);
  } else {                                      // open eyes (idle, waving)
    [left + 1, right].forEach(x => { R(x, y, 3, 4, INK); R(x, y, 1, 1, C.white); });
  }
}

function mouth(R, pose, y) {
  if (pose === "happy" || pose === "excited") { // open smile
    R(21, y, 6, 1, INK); R(21, y + 1, 1, 2, INK); R(26, y + 1, 1, 2, INK); R(22, y + 3, 4, 1, INK); R(22, y + 1, 4, 2, C.rose);
  } else if (pose === "waving") {               // little open "hi!"
    R(22, y, 4, 4, INK); R(23, y + 1, 2, 2, C.rose);
  } else if (pose === "studying") {             // concentrating
    R(22, y + 1, 4, 1, INK);
  } else {
    R(21, y, 1, 1, INK); R(22, y + 1, 1, 1, INK); R(23, y, 2, 1, INK); R(25, y + 1, 1, 1, INK); R(26, y, 1, 1, INK);
  }
}

function heart(R, x, y) {
  R(x + 1, y, 2, 1, HEART); R(x + 4, y, 2, 1, HEART); R(x, y + 1, 7, 2, HEART);
  R(x + 1, y + 3, 5, 1, HEART); R(x + 2, y + 4, 3, 1, HEART); R(x + 3, y + 5, 1, 1, HEART);
  R(x + 1, y + 1, 1, 1, C.white);
}
const sparkle = (R, x, y) => { R(x - 2, y, 5, 1, GOLD); R(x, y - 2, 1, 5, GOLD); R(x, y, 1, 1, C.white); };
function zed(R, x, y, n) { R(x, y, n, 1, INK); for (let i = 0; i < n - 2; i++) R(x + n - 2 - i, y + 1 + i, 1, 1, INK); R(x, y + n - 1, n, 1, INK); }

/* Accessories are placed from the head's centre, so they follow every pose */
function accessories({ R, E, B }, worn, x, y, asleep) {
  if (worn.includes("flower-crown")) {
    R(x - 11, y - 10, 22, 2, C.leaf);
    [[-10, C.pink], [-5, C.butter], [0, C.lav], [5, C.pink], [10, C.sky]].forEach(([dx, c]) => { E(x + dx, y - 10, 2, 2, c); R(x + dx, y - 10, 1, 1, C.white); });
  }
  if (worn.includes("bunny-hat")) { B(x - 8, y - 20, 16, 10, C.plum); R(x - 7, y - 13, 14, 2, C.butter); B(x - 12, y - 11, 24, 4, C.plum); }
  if (worn.includes("pink-bow")) { const bx = x - (asleep ? 7 : 10), by = y - 11; B(bx - 6, by - 3, 6, 8, C.rose); B(bx + 1, by - 3, 6, 8, C.rose); B(bx - 2, by - 1, 5, 4, C.pink); }
  if (worn.includes("round-glasses") && !asleep) {
    [x - 12, x + 2].forEach(gx => { R(gx + 1, y - 4, 7, 1, INK); R(gx + 1, y + 4, 7, 1, INK); R(gx, y - 3, 1, 7, INK); R(gx + 8, y - 3, 1, 7, INK); });
    R(x - 3, y - 1, 5, 1, INK);
  }
}

function drawAsleep(tools, frame, worn) {
  const { R, E } = tools;
  E(30, 45, 15, 9, FUR); E(43, 44, 4, 4, FUR);                 // curled body and tail
  E(22, 31, 4, 9, FUR); E(22, 32, 1.5, 6, C.pink, false);      // ears
  E(30, 32, 4, 8, FUR); E(30, 33, 1.5, 5, C.pink, false);
  E(17, 44, 12, 10, FUR);                                      // head
  [10, 20].forEach(x => { R(x, 44, 4, 1, INK); R(x - 1, 43, 1, 1, INK); R(x + 4, 43, 1, 1, INK); });
  R(16, 48, 2, 1, INK); R(7, 47, 3, 2, C.pink); R(24, 47, 3, 2, C.pink);
  const step = frame % 3;
  zed(R, 34, 19 - step, 5);
  if (step > 0) zed(R, 40, 9 - step, 7);
  accessories(tools, worn, 17, 44, true);
}

export function drawBunny(canvas, pose, frame = 0, worn = data.equippedDecorations) {
  canvas.dataset.pose = pose;
  sprite(48, 56, tools => {
    const { R, E, B } = tools;
    if (pose === "sleeping") return drawAsleep(tools, frame, worn);
    const lift = pose === "happy" || pose === "excited" ? (frame % 2) * 3 : 0;  // joyful hop
    const y = 4 - lift;
    const at = (fn) => (x, dy, ...rest) => fn(x, dy + y, ...rest);
    const r = at(R), e = at(E), b = at(B);

    e(15, 11, 5, 10, FUR); e(15, 12, 2, 7, C.pink, false);      // ears
    e(32, 11, 5, 10, FUR); e(32, 12, 2, 7, C.pink, false);
    e(23.5, 39, 13, 10, FUR); e(15, 48, 6, 2.5, FUR); e(32, 48, 6, 2.5, FUR); // body, feet
    e(23.5, 25, 16, 12, FUR);                                   // head
    r(11, 33, 26, 1, FOLD);

    eyes(r, pose, frame, 22);
    const blush = pose === "happy" || pose === "excited" ? 6 : 4;
    r(9, 28, blush, 3, C.pink); r(39 - blush, 28, blush, 3, C.pink);
    r(23, 27, 2, 1, C.rose);
    mouth(r, pose, 29);

    if (pose === "waving") {                                    // one paw waves side to side
      const sway = frame % 2 ? 2 : -1;
      e(18, 40, 3, 4, FUR); e(38, 35, 3, 4, FUR); e(41 + sway, 27, 3.5, 6, FUR);
      r(40 + sway, 27, 3, 2, C.pink);
      r(46, 18 + (frame % 2), 1, 4, INK); r(43, 16 + (frame % 2), 1, 3, INK);
    } else if (pose === "excited") {                            // both paws high
      e(6, 24 + (frame % 2) * 2, 3.5, 6, FUR); e(41, 26 - (frame % 2) * 2, 3.5, 6, FUR);
      r(5, 22 + (frame % 2) * 2, 3, 2, C.pink); r(40, 24 - (frame % 2) * 2, 3, 2, C.pink);
      [[4, 8], [43, 10], [4, 44], [43, 45]].forEach(([x, dy], i) => { if ((i + frame) % 2) sparkle(r, x, dy); });
    } else if (pose === "studying") {                           // tiny open book
      b(10, 37, 15, 12, C.sky); b(23, 37, 15, 12, C.sky);
      r(12, 39, 11, 8, C.cream); r(25, 39, 11, 8, C.cream);
      [41, 43, 45].forEach(line => { r(14, line, 7, 1, C.plum); r(27, line, 7, 1, C.plum); });
      if (frame % 6 === 5) { r(23, 36, 4, 11, INK); r(24, 37, 2, 9, C.white); }  // page turning
      e(10, 45, 3, 3, FUR); e(37, 45, 3, 3, FUR);
    } else {
      e(17, 40, 2.5, 3, FUR); e(30, 40, 2.5, 3, FUR);
    }
    if (pose === "happy") { heart(R, 1, 14 - (frame % 3) * 3); heart(R, 39, 10 - ((frame + 1) % 3) * 3); }
    accessories({ R: r, E: e, B: b }, worn, 24, 25, false);
  }, canvas);
}

/* ---------- which pose is showing ---------- */
let current = "idle", frame = 0, timeout = null;
let restingPose = () => "idle";
export const setRestingPose = fn => { restingPose = fn; };
export const pose = () => current;

/* Canvases marked data-bunny follow the live pose; data-bunny="excited" stays in that pose */
export function redraw() {
  document.querySelectorAll("canvas[data-bunny]").forEach(c => drawBunny(c, c.dataset.bunny || current, frame));
}

function show(name) {
  current = name;
  redraw();
  emit("pose", name);
}

export function react(name, speech) {
  clearTimeout(timeout);
  show(POSES.includes(name) ? name : restingPose());
  if (speech) emit("speech", speech);
  if (["waving", "happy", "excited"].includes(name)) timeout = setTimeout(rest, name === "excited" ? 5000 : 2600);
}
export function rest() { clearTimeout(timeout); show(restingPose()); }

const still = window.matchMedia("(prefers-reduced-motion: reduce)");
setInterval(() => {
  if (still.matches || document.hidden) return;
  frame++;
  redraw();
  emit("frame", frame);
}, 320);
