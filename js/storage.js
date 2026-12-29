/* Saved data, preferences, XP and badges (same keys as earlier versions). */
import { LEVELS, ACHIEVEMENTS, STARTER_COURSE, STARTER_LESSONS } from "./data.js";
import { emit, toast } from "./ui.js";

const DATA_KEY = "pippin-desktop-v2";
const PREFS_KEY = "pippin-prefs";
export const TIMER_KEY = "pippin-timer-v1";

export const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { toast("Couldn't save. Check browser storage."); }
}

const LISTS = ["notes", "events", "courses", "lessons", "journal", "achievements", "inventory",
  "equippedDecorations", "completedLessons", "reviewedNotes", "rewardsClaimed"];

function load() {
  const saved = read(DATA_KEY) || {};
  const data = { totalXP: 0, spentXP: 0, focusMinutes: 0, completedSessions: 0, ...saved };
  LISTS.forEach(key => { if (!Array.isArray(data[key])) data[key] = []; });
  if (!data.seeded && !data.courses.length && !data.lessons.length) {
    data.courses.push({ ...STARTER_COURSE });
    data.lessons.push(...STARTER_LESSONS.map(lesson => ({ ...lesson })));
  }
  data.seeded = true;
  if (!data.importedRedesign) importRedesign(data);
  return data;
}

/* The earlier notebook and subject screens saved under their own keys: bring those over once */
function importRedesign(data) {
  const list = key => { const value = read(key); return Array.isArray(value) ? value : []; };
  const samples = ["Small progress is still progress. Keep learning, one page at a time!",
    "Break big topics into smaller lessons.\nWrite down questions.\nReview what I learned."];
  list("pippin-notebook-v2").filter(n => !samples.includes(n.content)).forEach(n => {
    const updated = n.updated || Date.now(), date = new Date(updated);
    data.notes.push({ id: `notebook-${n.id}`, title: n.title || "Untitled note", body: n.content || "", pinned: false,
      deleted: false, updatedAt: updated, date: dateKey(date.getFullYear(), date.getMonth(), date.getDate()) });
  });
  list("pippin-subjects-v1").forEach(s => {
    if (!data.courses.some(c => c.name === s.name)) data.courses.push({ id: `subject-${s.id}`, name: s.name, description: s.description || "" });
  });
  data.importedRedesign = true;
}

export const data = load();
export const prefs = { light: "auto", sound: true, lamp: null, ...read(PREFS_KEY) };
export const save = () => write(DATA_KEY, data);
export const savePrefs = () => write(PREFS_KEY, prefs);
export const importSave = text => {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.notes)) throw new Error("not a Pippin save");
  write(DATA_KEY, parsed);
};

export const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
export function dateKey(y, m, d) { return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`; }
export const todayKey = () => { const d = new Date(); return dateKey(d.getFullYear(), d.getMonth(), d.getDate()); };

export const level = () => LEVELS.filter(l => data.totalXP >= l.xp).at(-1);
export const nextLevel = () => LEVELS.find(l => l.xp > data.totalXP);

export function checkAchievements() {
  ACHIEVEMENTS.forEach(badge => {
    if (data.achievements.includes(badge.id) || !badge.check(data)) return;
    data.achievements.push(badge.id);
    toast(`Badge unlocked: ${badge.title}`);
    emit("celebrate", "New badge!");
  });
  save();
}

export function addXP(amount, reason) {
  const before = level().name;
  data.totalXP += amount;
  toast(`+${amount} XP — ${reason}`);
  if (level().name !== before) emit("celebrate", "Level up!");
  checkAchievements();
  emit("xp");
}

/* One reward for several new keys, with a single pop-up */
export function claimEach(keys, amount, reason) {
  const fresh = [...new Set(keys)].filter(key => !data.rewardsClaimed.includes(key));
  if (!fresh.length) return 0;
  data.rewardsClaimed.push(...fresh);
  addXP(fresh.length * amount, reason);
  return fresh.length * amount;
}

/* Give a reward only once per key, so XP can't be farmed */
export function claim(key, amount, reason) {
  if (data.rewardsClaimed.includes(key)) return 0;
  data.rewardsClaimed.push(key);
  addXP(amount, reason);
  return amount;
}
