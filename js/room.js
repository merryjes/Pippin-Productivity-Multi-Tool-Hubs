/* The 8-bit bedroom: furniture sprites, day/night lighting, layout and tappable props. */
import { sprite, INK, C } from "./pixel.js";
import { $, $$ } from "./ui.js";

const SPRITES = {
  rug: [100, 26, ({ E }) => { E(49.5, 12.5, 48, 12, C.lav); E(49.5, 12.5, 38, 9, C.pink, false); E(49.5, 12.5, 26, 6, C.cream, false); }],
  bed: [70, 46, ({ R, B, E }) => {
    B(0, 4, 9, 40, C.honey, C.wood); B(64, 18, 6, 26, C.honey, C.wood);
    B(6, 22, 60, 16, C.cream, C.lav); B(27, 22, 39, 16, C.pink, C.rose);
    for (let x = 34; x < 64; x += 9) R(x, 24, 2, 9, C.cream);
    E(18, 20, 9, 5, C.white); E(18, 14, 5, 5, C.honey); E(14, 9, 2, 2, C.honey); E(22, 9, 2, 2, C.honey); R(16, 13, 1, 2, INK); R(20, 13, 1, 2, INK);
    E(29, 19, 4, 4, C.matcha); R(27, 18, 1, 1, INK); R(31, 18, 1, 1, INK);
    R(9, 38, 55, 3, INK); R(9, 39, 55, 1, C.wood);
  }],
  bookshelf: [36, 60, ({ R, B }) => {
    B(0, 0, 36, 58, C.honey); R(2, 56, 4, 4, INK); R(30, 56, 4, 4, INK);
    const books = [C.pink, C.sky, C.lav, C.butter, C.matcha, C.rose];
    for (let shelf = 0; shelf < 3; shelf++) {
      const top = 3 + shelf * 18;
      B(2, top, 32, 16, C.dark);
      for (let i = 0, x = 4; i < 7 && x < 31; i++, x += 4) {
        const h = 9 + ((i + shelf) % 3) * 2;
        B(x, top + 15 - h, 5, h, books[(i + shelf * 2) % 6]);
      }
    }
  }],
  desk: [66, 34, ({ R, B }) => { B(4, 6, 6, 28, C.wood, C.dark); B(56, 6, 6, 28, C.wood, C.dark); B(38, 6, 20, 16, C.honey, C.wood); R(46, 13, 4, 2, C.butter); B(0, 0, 66, 8, C.honey, C.wood); }],
  chair: [20, 32, ({ R, B }) => { B(2, 0, 16, 18, C.matcha, C.leaf); R(6, 4, 8, 8, C.cream); B(0, 17, 20, 6, C.matcha, C.leaf); B(2, 22, 4, 10, C.wood); B(14, 22, 4, 10, C.wood); }],
  lamp: [14, 18, ({ R, B }) => { B(3, 0, 8, 3, C.butter); B(1, 2, 12, 6, C.butter, C.honey); R(6, 8, 2, 7, INK); B(3, 14, 8, 4, C.rose); }],
  laptop: [20, 14, ({ R, B }) => { B(2, 0, 16, 11, C.lav); R(4, 2, 12, 7, C.sky); R(5, 3, 4, 1, C.white); R(5, 5, 7, 1, C.white); B(0, 10, 20, 4, C.cream, C.lav); }],
  notebook: [12, 7, ({ R, B }) => { B(0, 0, 12, 7, C.cream); R(6, 1, 1, 5, INK); R(2, 2, 3, 1, C.rose); R(2, 4, 3, 1, C.plum); R(8, 2, 3, 1, C.plum); R(8, 4, 2, 1, C.rose); }],
  books: [14, 13, ({ B }) => { B(0, 8, 14, 5, C.matcha); B(2, 4, 11, 5, C.pink); B(1, 0, 10, 5, C.butter); }],
  wardrobe: [36, 64, ({ R, B }) => { B(0, 0, 36, 60, C.honey); B(2, 6, 16, 50, C.pink, C.rose); B(18, 6, 16, 50, C.pink, C.rose); R(14, 30, 2, 5, C.butter); R(20, 30, 2, 5, C.butter); B(2, 59, 5, 5, C.wood); B(29, 59, 5, 5, C.wood); }],
  plant: [16, 24, ({ B, E }) => { E(5, 8, 3, 6, C.matcha); E(11, 8, 3, 6, C.leaf); E(8, 5, 3, 5, C.matcha); B(2, 13, 12, 4, C.rose); B(3, 16, 10, 8, C.pink, C.rose); }],
  clock: [18, 18, ({ R, E }) => { E(8.5, 8.5, 7.5, 7.5, C.cream); R(8, 4, 2, 6, INK); R(9, 8, 5, 2, INK); [[8, 2], [8, 14], [2, 8], [14, 8]].forEach(p => R(p[0], p[1], 1, 1, C.rose)); }],
  posterA: [18, 22, ({ R, B, E }) => { B(0, 0, 18, 22, C.wood); R(2, 2, 14, 18, C.cream); E(8.5, 10, 4, 4, C.pink); R(5, 17, 8, 1, C.plum); }],
  posterB: [18, 22, ({ R, B }) => { B(0, 0, 18, 22, C.wood); R(2, 2, 14, 18, C.sky); for (let i = 0; i < 6; i++) R(8 - i, 9 + i, 2 + i * 2, 1, C.leaf); R(12, 4, 3, 3, C.butter); }]
};

/* name, tooltip, what it does (data-go opens a view) */
const PROPS = [
  ["rug"], ["window", "Window • Day / Night", 'data-poke="window"'], ["clock", "Clock • Start Timer", 'data-go="timer"'],
  ["posterA"], ["posterB"], ["bed"], ["bookshelf", "Bookshelf • Flashcards", 'data-go="flashcards"'],
  ["wardrobe", "Wardrobe • Dress Pippin", 'data-go="inventory"'], ["desk", "Desk • Open Courses", 'data-go="study"'],
  ["chair"], ["plant"], ["lamp", "Lamp • Glow", 'data-poke="lamp"'], ["laptop", "Laptop • Open Notes", 'data-go="notes"'],
  ["notebook", "Notebook • Notes", 'data-go="notes"'], ["books", "Books • Quiz", 'data-go="quiz"']
];

export const roomHTML = `<div id="stage"><canvas id="backdrop"></canvas>
${PROPS.map(([name, tip, action]) => tip
  ? `<button type="button" class="prop ${name}" data-item="${name}" data-tip="${tip}" aria-label="${tip}" ${action}><canvas></canvas></button>`
  : `<div class="prop ${name}" data-item="${name}"><canvas></canvas></div>`).join("")}
<canvas id="lamp-glow" aria-hidden="true"></canvas>
<button type="button" id="pippin" class="bunny-wrap" data-tip="Pippin • Pet me" aria-label="Pet Pippin">
  <span id="speech" class="speech quiet"></span><canvas data-bunny></canvas>
</button></div>`;

export function drawWindow(night, twinkle = 0) {
  sprite(48, 42, ({ R, B }) => {
    B(0, 0, 48, 40, night ? C.wood : C.honey);
    R(3, 3, 42, 34, night ? C.night : C.sky);
    if (night) {
      R(33, 7, 6, 10, C.butter); R(31, 9, 10, 6, C.butter); R(36, 6, 5, 8, C.night);
      [[8, 8], [16, 28], [20, 11], [40, 27], [10, 20], [29, 31]].forEach(([x, y], i) => {
        R(x, y, 1, 1, C.white);
        if ((i + twinkle) % 3 === 0) { R(x - 1, y, 3, 1, C.white); R(x, y - 1, 1, 3, C.white); }
      });
    } else {
      R(33, 7, 7, 7, C.butter);
      [[7, 12], [24, 24]].forEach(([x, y]) => { R(x, y, 14, 4, C.white); R(x + 3, y - 3, 7, 3, C.white); });
    }
    R(23, 2, 2, 36, INK); R(2, 19, 44, 2, INK); R(0, 39, 48, 3, INK); R(1, 40, 46, 1, C.cream);
  }, $(".prop.window canvas"));
}

/* Striped wall, baseboard and plank floor */
function drawBackdrop(W, H, floorY, night) {
  const p = night ? { a: "#574a86", b: "#4e427a", dot: "#6c5da0", floor: "#6b4a62", line: "#4f3449", grain: "#7d5872", base: "#3a2748" }
                  : { a: "#fff1dc", b: "#ffe3d1", dot: "#f7b6c8", floor: "#d99a5b", line: "#b8763f", grain: "#e8b075", base: "#b8763f" };
  sprite(W, H, ({ R, D }) => {
    R(0, 0, W, floorY, p.a);
    for (let x = 4; x < W; x += 20) {
      R(x, 0, 9, floorY, p.b);
      for (let y = 8; y < floorY - 8; y += 18) { R(x + 14, y, 1, 3, p.dot); R(x + 13, y + 1, 3, 1, p.dot); }
    }
    D(0, floorY - 8, W, 4, p.b);
    R(0, floorY - 4, W, 1, INK); R(0, floorY - 3, W, 3, p.base); R(0, floorY, W, 1, INK);
    R(0, floorY + 1, W, H - floorY, p.floor);
    for (let y = floorY + 10, row = 0; y < H; y += 10, row++) {
      R(0, y, W, 1, p.line);
      for (let x = (row % 2) * 24; x < W; x += 48) { R(x, y - 9, 1, 9, p.line); R(x + 8, y - 5, 10, 1, p.grain); }
    }
    D(0, floorY + 1, W, 3, p.line);
  }, $("#backdrop"));
}

function drawGlow() {
  sprite(64, 64, ({ R }) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const d = Math.hypot(x - 31.5, y - 31.5);
      if ((d < 14 && (x + y) % 2 === 0) || (d >= 14 && d < 23 && x % 2 === 0 && y % 2 === 0) || (d >= 23 && d < 31 && x % 4 === 0 && y % 4 === 0))
        R(x, y, 1, 1, "#ffdc80");
    }
  }, $("#lamp-glow"));
}

let grid = { s: 4, W: 320, bunnyBottom: 150 }, asleep = false;

function place(name, x, y, w, h) {
  const { s } = grid;
  Object.assign($(`[data-item="${name}"]`).style, { left: `${x * s}px`, top: `${y * s}px`, width: `${w * s}px`, height: `${h * s}px` });
}

export function placeBunny(sleeping = asleep) {
  asleep = sleeping;
  const { s, W, bunnyBottom } = grid;
  const button = $("#pippin"), bed = $('[data-item="bed"]');
  button.classList.toggle("sleeping", asleep);
  Object.assign(button.style, {
    width: `${48 * s}px`, height: `${56 * s}px`,
    left: asleep ? `${parseFloat(bed.style.left) + 18 * s}px` : `${(Math.round(W / 2) - 24) * s}px`,   // curled up on the blanket
    top: asleep ? `${parseFloat(bed.style.top) - 24 * s}px` : `${(bunnyBottom - 54) * s}px`
  });
}

/* The pixel grid follows the screen, so nothing is cropped or floating */
export function layoutRoom(night) {
  const vw = window.innerWidth, vh = window.innerHeight, tall = vw / vh < 1;
  let s = tall ? Math.min(vw / 194, vh / 340) : Math.min(vw / 320, vh / 180);
  s = Math.max(1, Math.floor(s * 4) / 4);
  const W = Math.ceil(vw / s), H = Math.ceil(vh / s), floorY = Math.round(H * .62);
  const dock = Math.ceil((vw < 768 ? 78 : 96) / s);
  const bunnyBottom = Math.min(floorY + (tall ? 104 : 60), H - dock - 10);
  grid = { s, W, bunnyBottom };

  Object.assign($("#stage").style, { width: `${W * s}px`, height: `${H * s}px` });
  drawBackdrop(W, H, floorY, night);
  $$(".prop canvas").forEach(canvas => {
    const art = SPRITES[canvas.parentElement.dataset.item];
    if (!art) return;
    const lit = ["lamp", "laptop"].includes(canvas.parentElement.dataset.item);
    sprite(art[0], art[1], art[2], canvas, night && !lit);
  });
  drawWindow(night);
  drawGlow();

  const back = floorY + 7, deskTop = back - 34;
  const put = (name, x, bottom) => { const [w, h] = SPRITES[name]; place(name, x, bottom - h, w, h); };
  let deskX;
  if (tall) {
    deskX = Math.round((W - 66) / 2);
    place("window", 8, floorY - 112, 48, 42);
    put("clock", Math.round(W / 2) - 9, floorY - 80);
    put("posterA", W - 50, floorY - 82); put("posterB", W - 27, floorY - 90);
    put("bookshelf", 3, back); put("wardrobe", W - 39, back);
    put("chair", deskX + 68, floorY + 14);
    put("bed", 2, Math.min(floorY + 54, bunnyBottom - 40));
    put("plant", W - 21, Math.min(floorY + 46, bunnyBottom - 30));
  } else {
    const o = Math.round((W - 320) / 2);
    deskX = o + 127;
    place("window", o + 34, floorY - 92, 48, 42);
    put("clock", o + 151, floorY - 74);
    put("posterA", o + 204, floorY - 62); put("posterB", o + 227, floorY - 70);
    put("bed", o + 6, floorY + 24);
    put("bookshelf", o + 84, back); put("wardrobe", o + 240, back);
    put("chair", o + 198, floorY + 14); put("plant", o + 290, floorY + 12);
  }
  put("desk", deskX, back);
  put("lamp", deskX + 3, deskTop + 1); put("notebook", deskX + 18, deskTop + 1);
  put("laptop", deskX + 31, deskTop + 1); put("books", deskX + 51, deskTop + 1);
  put("rug", Math.round(W / 2) - 50, bunnyBottom + 8);
  Object.assign($("#lamp-glow").style, { left: `${(deskX - 22) * s}px`, top: `${(deskTop - 42) * s}px`, width: `${64 * s}px`, height: `${64 * s}px` });
  placeBunny();
}
