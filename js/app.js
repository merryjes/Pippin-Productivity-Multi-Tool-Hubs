/* Entry point: builds the page, routes between views, handles day/night and taps. */
import { $, $$, emit, on, playSound } from "./ui.js";
import { TABS, PET_LINES } from "./data.js";
import { data, prefs, savePrefs, checkAchievements } from "./storage.js";
import { icon } from "./pixel.js";
import { react, rest, redraw, pose, setRestingPose } from "./bunny.js";
import { roomHTML, layoutRoom, placeBunny, drawWindow } from "./room.js";
import { timer, timerPose } from "./timer.js";
import { notes, editNote } from "./notes.js";
import { calendar } from "./calendar.js";
import { courses } from "./courses.js";
import { flashcards } from "./flashcards.js";
import { quizView, startQuiz } from "./quiz.js";
import { inventory, game, settings } from "./profile.js";

const views = { timer, notes, calendar, study: courses, flashcards, quiz: quizView, inventory, game, settings };
const order = ["home", ...Object.keys(views)];
let current = "home";
const isNight = () => document.body.dataset.time === "night";

$("#app").innerHTML = `${roomHTML}
<header class="hud">
  <button type="button" class="pill brand" data-home>${icon("home")} <span>Pippin</span></button>
  <div class="hud-right">
    <button type="button" class="pill" id="time-toggle" aria-label="Change lighting"></button>
    <button type="button" class="pill" data-go="game" aria-label="Stars and achievements">${icon("star")} <span id="xp"></span></button>
  </div>
</header>
<button type="button" id="mini" class="pill" data-go="timer" aria-label="Open focus timer">${icon("timer")} <span id="mini-timer"></span></button>
<main id="panels">${Object.keys(views).map(name => `<section id="view-${name}" class="view" hidden></section>`).join("")}</main>
<nav class="dock" aria-label="Main">${TABS.map(([id, art, label]) => `<button type="button" data-go="${id}">${icon(art)}<span>${label}</span></button>`).join("")}</nav>`;

Object.entries(views).forEach(([name, view]) => view.mount($(`#view-${name}`)));

/* ---------- router ---------- */
function go(name) {
  if (!order.includes(name)) return;
  const changed = name !== current;
  const direction = order.indexOf(name) > order.indexOf(current) ? "from-right" : "from-left";
  current = name;
  document.body.dataset.screen = name;
  Object.keys(views).forEach(key => {
    const el = $(`#view-${key}`);
    el.hidden = key !== name;
    el.classList.remove("from-right", "from-left", "drop");
  });
  $$(".dock button").forEach(button => {
    const active = button.dataset.go === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
    if (active) button.scrollIntoView({ inline: "nearest", block: "nearest" });
  });
  views[name]?.show();
  redraw();
  if (!changed) return;
  playSound("page", prefs.sound);
  if (name === "home") {
    react("waving", "Welcome back!");
  } else {
    const el = $(`#view-${name}`);
    el.scrollTop = 0;
    el.classList.add(name === "calendar" ? "drop" : direction);
  }
}

/* ---------- day and night ---------- */
function updateLight() {
  const hour = new Date().getHours();
  const time = ["day", "night"].includes(prefs.light) ? prefs.light : hour >= 6 && hour < 18 ? "day" : "night";
  const changed = document.body.dataset.time !== time;
  document.body.dataset.time = time;
  document.body.classList.toggle("lamp-on", prefs.lamp ?? time === "night");
  $("#time-toggle").textContent = time === "day" ? "☀ DAY" : "☾ NIGHT";
  if (!changed) return;
  layoutRoom(time === "night");
  rest();
}
function setLight(value) { prefs.light = value; prefs.lamp = null; savePrefs(); updateLight(); }

/* Pippin's resting pose: the timer first, then sleeping at night */
setRestingPose(() => timerPose() || (isNight() ? "sleeping" : "idle"));

/* ---------- events between modules ---------- */
let speechTimeout;
on("speech", text => {
  const bubble = $("#speech");
  bubble.textContent = text;
  bubble.classList.remove("quiet");
  clearTimeout(speechTimeout);
  speechTimeout = setTimeout(() => bubble.classList.add("quiet"), 3200);
});
on("pose", name => placeBunny(name === "sleeping"));
on("frame", frame => { if (isNight() && frame % 3 === 0) drawWindow(true, frame / 3); });
on("celebrate", text => react("excited", text));
on("xp", () => { $("#xp").textContent = `${data.totalXP} XP`; });
on("light", setLight);
on("quiz", collection => { go("quiz"); startQuiz(collection); });
on("scrolltop", () => { $(`#view-${current}`)?.scrollTo(0, 0); });

/* ---------- taps and keys ---------- */
let line = 0;
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.go) go(button.dataset.go);
  if ("home" in button.dataset || button.classList.contains("handle")) go("home");
  if (button.id === "pippin") { react("happy", PET_LINES[line++ % PET_LINES.length]); playSound("chirp", prefs.sound); }
  else playSound("click", prefs.sound);
  if (button.id === "time-toggle" || button.dataset.poke === "window") setLight(isNight() ? "day" : "night");
  if (button.dataset.poke === "lamp") { prefs.lamp = !document.body.classList.contains("lamp-on"); savePrefs(); updateLight(); }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && current !== "home" && !$(".modal")) go("home");
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) || event.ctrlKey || event.metaKey || event.altKey || $(".modal")) return;
  if (event.key.toLowerCase() === "n") { event.preventDefault(); editNote(); }
  if (event.key.toLowerCase() === "f") go("timer");
});

window.addEventListener("resize", () => layoutRoom(isNight()));

/* ---------- start ---------- */
updateLight();
emit("xp");
checkAchievements();
timer.restore();
setInterval(updateLight, 60000);
react("waving", "Hi! Welcome home!");
