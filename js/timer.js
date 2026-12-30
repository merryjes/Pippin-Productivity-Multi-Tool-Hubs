/* Pomodoro timer: deadline based, so it survives refreshes and background tabs. */
import { $, $$, viewHead, toast, emit, playSound } from "./ui.js";
import { data, prefs, save, addXP, read, write, TIMER_KEY } from "./storage.js";
import { react, rest, redraw } from "./bunny.js";

const state = { duration: 1500, remaining: 1500, deadline: null, running: false, mode: "Focus", ...read(TIMER_KEY) };
const MODES = { 25: "Focus", 5: "Short Break", 15: "Long Break" };
let root, interval;

export const timerPose = () => !state.running ? null
  : state.mode === "Long Break" ? "sleeping" : state.mode === "Short Break" ? "idle" : "studying";

const clock = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const left = () => Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
const store = () => write(TIMER_KEY, state);

function paint() {
  const time = clock(state.remaining);
  const display = $("#timer", root);
  display.textContent = time;
  display.style.setProperty("--progress", `${(1 - state.remaining / state.duration) * 100}%`);
  $("#mini-timer").textContent = time;
  document.title = state.running ? `${time} — Pippin` : "Pippin — Cozy Study Life";
  $("[data-start]", root).disabled = state.running;
  $("[data-pause]", root).disabled = !state.running;
  $$("[data-mode]", root).forEach(b => b.classList.toggle("active", MODES[b.dataset.mode] === state.mode));
  $("#timer-status", root).textContent = state.running
    ? (state.mode.includes("Break") ? "Enjoy your break..." : "Focus time is running...")
    : state.remaining <= 0 ? "Time's up!" : state.remaining < state.duration ? "Paused." : "Ready when you are!";
  $("#timer-totals", root).textContent = `${data.completedSessions} sessions · ${data.focusMinutes} minutes focused`;
}

function stop() {
  clearInterval(interval);
  Object.assign(state, { running: false, deadline: null });
}

function tick() {
  state.remaining = left();
  if (state.remaining <= 0) finish();
  else paint();
}

function start() {
  if (state.running) return;
  if (state.remaining <= 0) state.remaining = state.duration;
  Object.assign(state, { running: true, deadline: Date.now() + state.remaining * 1000 });
  clearInterval(interval);
  interval = setInterval(tick, 250);
  store(); paint();
  react(timerPose(), { Focus: "You've got this!", "Long Break": "Zzz... nap time." }[state.mode] || "Here we go!");
}

function pause() {
  if (!state.running) return;
  state.remaining = left();
  if (state.remaining <= 0) return finish();
  stop(); store(); paint();
  rest(); emit("speech", "Taking a little pause?");
}

function set(seconds, mode) {
  stop();
  Object.assign(state, { duration: seconds, remaining: seconds, mode });
  store(); paint(); rest();
}

function finish() {
  stop();
  state.remaining = 0;
  const counts = state.mode === "Focus" || (state.mode === "Custom" && state.duration >= 900);
  if (counts) {
    data.completedSessions++;
    data.focusMinutes += Math.round(state.duration / 60);
    addXP(15, "Focus session completed!");
  }
  save(); store(); paint();
  react("excited", "You did it! Time for a break!");
  playSound("chime", prefs.sound);
  toast("Timer finished!");
  try { if (Notification.permission === "granted") new Notification("Pippin", { body: "Your timer has finished. Great work!" }); }
  catch { /* notifications are not available everywhere */ }
}

export const timer = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Focus Timer")}
      <div class="row">${[25, 5, 15].map(m => [m, MODES[m]])
        .map(([m, label]) => `<button type="button" data-mode="${m}">${label} ${m}</button>`).join("")}</div>
      <div id="timer" role="timer"></div>
      <p class="center" id="timer-status"></p>
      <canvas class="mascot" data-bunny aria-label="Pippin"></canvas>
      <div class="row"><button type="button" data-start class="primary">Start</button><button type="button" data-pause>Pause</button><button type="button" data-reset>Reset</button></div>
      <p class="center caption" id="timer-totals"></p>
      <details><summary>Custom time</summary>
        <div class="three"><input name="h" type="number" min="0" max="24" placeholder="Hours" aria-label="Hours"><input name="m" type="number" min="0" max="59" placeholder="Minutes" aria-label="Minutes"><input name="s" type="number" min="0" max="59" placeholder="Seconds" aria-label="Seconds"></div>
        <div class="row"><button type="button" data-custom>Set time</button></div>
      </details>`;
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.mode) {
        if (!state.running || confirm("Stop the running timer and switch?")) set(button.dataset.mode * 60, MODES[button.dataset.mode]);
      } else if ("start" in button.dataset) start();
      else if ("pause" in button.dataset) pause();
      else if ("reset" in button.dataset) set(state.duration, state.mode);
      else if ("custom" in button.dataset) {
        const [h, m, s] = ["h", "m", "s"].map(n => Number($(`[name=${n}]`, el).value || 0));
        const total = h * 3600 + m * 60 + s;
        if (total <= 0 || total > 86400) return toast("Choose between 1 second and 24 hours.");
        set(total, "Custom");
        toast("Custom timer set!");
      }
    });
  },
  show() { paint(); redraw(); },
  /* called once after the room exists */
  restore() {
    if (state.running) {
      if (left() <= 0) return finish();
      state.remaining = left();
      interval = setInterval(tick, 250);
    }
    paint();
  }
};

// Pippin timer session persistence
const TIMER_HISTORY_KEY = "pippin-timer-history";

export function getTimerHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(TIMER_HISTORY_KEY) || "[]");
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

export function saveTimerSession(session) {
  if (!session || typeof session !== "object") return [];

  const history = getTimerHistory();
  const entry = {
    id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
    date: new Date().toISOString(),
    ...session
  };

  history.unshift(entry);
  const updated = history.slice(0, 100);

  try {
    localStorage.setItem(TIMER_HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn("Could not save timer history:", error);
  }

  return updated;
}

export function clearTimerHistory() {
  localStorage.removeItem(TIMER_HISTORY_KEY);
  return [];
}

