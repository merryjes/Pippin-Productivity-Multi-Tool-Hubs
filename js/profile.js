/* Outfits, achievements and settings. */
import { $, esc, viewHead, toast, emit } from "./ui.js";
import { ACHIEVEMENTS, OUTFITS } from "./data.js";
import { data, prefs, save, savePrefs, level, nextLevel, importSave } from "./storage.js";
import { drawBunny, react, redraw } from "./bunny.js";

let wardrobeRoot, gameRoot, settingsRoot;

function paintWardrobe() {
  $(".body", wardrobeRoot).innerHTML = OUTFITS.map(([id, label]) => {
    const on = data.equippedDecorations.includes(id);
    const preview = document.createElement("canvas");
    drawBunny(preview, "idle", 0, [id]);
    return `<button type="button" data-wear="${id}" aria-pressed="${on}"><img src="${preview.toDataURL()}" alt=""><b>${label}</b><small>${on ? "Wearing ✓" : "Tap to wear"}</small></button>`;
  }).join("");
}

export const inventory = {
  mount(el) {
    wardrobeRoot = el;
    el.innerHTML = `${viewHead("Wardrobe")}<p class="caption">Tap to dress Pippin. Hat and flower crown swap with each other.</p><div class="body grid"></div>`;
    el.addEventListener("click", event => {
      const id = event.target.closest("[data-wear]")?.dataset.wear;
      if (!id) return;
      let worn = data.equippedDecorations;
      const wearing = !worn.includes(id), head = ["flower-crown", "bunny-hat"];
      if (!wearing) worn = worn.filter(item => item !== id);
      else worn = [...(head.includes(id) ? worn.filter(item => !head.includes(item)) : worn), id];
      data.equippedDecorations = worn;
      save(); paintWardrobe(); redraw();
      react("happy", wearing ? "Do I look cute?" : "All tidy!");
    });
  },
  show: () => paintWardrobe()
};

export const game = {
  mount(el) { gameRoot = el; el.innerHTML = `${viewHead("Achievements")}<div class="body"></div>`; },
  show() {
    const now = level(), next = nextLevel();
    const percent = next ? (data.totalXP - now.xp) / (next.xp - now.xp) * 100 : 100;
    $(".body", gameRoot).innerHTML = `<h3>${now.name}</h3>
      <p><b>${data.totalXP} XP</b> <span class="caption">${next ? `${next.xp - data.totalXP} XP until ${next.name}` : "Highest level!"}</span></p>
      <div class="track"><div style="width:${percent}%"></div></div>
      <p class="caption">${data.completedSessions} sessions · ${data.completedLessons.length} lessons done · ${data.achievements.length} badges</p>
      <div class="grid divider">${ACHIEVEMENTS.map(a => `<article class="badge ${data.achievements.includes(a.id) ? "unlocked" : "locked"}"><h3>${esc(a.title)}</h3><p>${esc(a.about)}</p></article>`).join("")}</div>`;
  }
};

export const settings = {
  mount(el) {
    settingsRoot = el;
    el.innerHTML = `${viewHead("Settings")}
      <label class="setting">Sound effects <input type="checkbox" name="sound"></label>
      <label class="setting">Lighting <select name="light"><option value="auto">Automatic</option><option value="day">Day</option><option value="night">Night</option></select></label>
      <div class="setting">Timer alerts <button type="button" data-notify>Enable</button></div>
      <details><summary>Move my save</summary>
        <textarea name="save" rows="4" placeholder="Paste a Pippin save here" aria-label="Pippin save"></textarea>
        <div class="row"><button type="button" data-export>Show my save</button><button type="button" data-import>Load this save</button></div></details>`;
    el.addEventListener("change", event => {
      if (event.target.name === "sound") { prefs.sound = event.target.checked; savePrefs(); }
      if (event.target.name === "light") emit("light", event.target.value);
    });
    el.addEventListener("click", event => {
      if (event.target.closest("[data-notify]") && "Notification" in window) Notification.requestPermission().catch(() => {});
      const box = $("textarea", el);
      if (event.target.closest("[data-export]")) { box.value = JSON.stringify(data); box.select(); }
      if (event.target.closest("[data-import]") && confirm("Replace everything saved here with this save?")) {
        try { importSave(box.value); location.reload(); }
        catch { toast("That doesn't look like a Pippin save."); }
      }
    });
  },
  show() {
    $("[name=sound]", settingsRoot).checked = prefs.sound;
    $("[name=light]", settingsRoot).value = ["day", "night"].includes(prefs.light) ? prefs.light : "auto";
  }
};
