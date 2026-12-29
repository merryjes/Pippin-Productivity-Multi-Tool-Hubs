/* Month calendar with events. */
import { $, esc, viewHead, formatDate, formDialog, toast } from "./ui.js";
import { data, save, makeId, dateKey, todayKey } from "./storage.js";

let root, month = new Date(), selected = todayKey();

function paint() {
  const y = month.getFullYear(), m = month.getMonth();
  $("#month-label", root).textContent = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  let cells = "<i></i>".repeat(new Date(y, m, 1).getDay());
  for (let day = 1; day <= new Date(y, m + 1, 0).getDate(); day++) {
    const key = dateKey(y, m, day);
    const has = data.events.some(e => e.date === key);
    const classes = ["day", key === todayKey() && "today", key === selected && "selected"].filter(Boolean).join(" ");
    cells += `<button type="button" class="${classes}" data-date="${key}"><span>${day}</span>${has ? '<small class="dot"></small>' : ""}</button>`;
  }
  $("#month-grid", root).innerHTML = cells;
  $("#day-label", root).textContent = formatDate(selected);
  const list = data.events.filter(e => e.date === selected).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  $("#day-events", root).innerHTML = list.length ? list.map(e => `
    <article class="card"><h3>${esc(e.title)}</h3><p>${esc(e.description || "")}</p><small>${esc(e.time || "All day")}</small>
    <div class="actions"><button type="button" data-edit="${e.id}">Edit</button><button type="button" data-delete="${e.id}">Delete</button></div></article>`).join("")
    : '<p class="center">No plans for this day yet.</p>';
}

function editEvent(id) {
  const item = data.events.find(e => e.id === id);
  formDialog(item ? "Edit Event" : "New Event", [
    { name: "title", label: "Title", value: item?.title, required: true },
    { name: "description", label: "Details", type: "textarea", value: item?.description },
    { name: "date", label: "Date", type: "date", value: item?.date || selected, required: true },
    { name: "time", label: "Time", type: "time", value: item?.time }
  ], values => {
    if (!values.title || !values.date) { toast("Add a title and date."); return false; }
    if (item) Object.assign(item, values);
    else data.events.push({ id: makeId(), ...values });
    selected = values.date;
    month = new Date(`${selected}T12:00:00`);
    save(); paint();
  });
}

export const calendar = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Calendar")}
      <div class="bar between"><button type="button" data-step="-1" aria-label="Previous month">◀</button><h3 id="month-label"></h3><button type="button" data-step="1" aria-label="Next month">▶</button></div>
      <div class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => `<span>${d}</span>`).join("")}</div>
      <div class="week" id="month-grid"></div>
      <div class="bar between divider"><h3 id="day-label"></h3><button type="button" class="primary" data-new>+ Event</button></div>
      <div id="day-events"></div>`;
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const { step, date, edit, delete: remove } = button.dataset;
      if (step) { month = new Date(month.getFullYear(), month.getMonth() + Number(step), 1); paint(); }
      if (date) { selected = date; paint(); }
      if ("new" in button.dataset) editEvent();
      if (edit) editEvent(edit);
      if (remove && confirm("Delete this event?")) { data.events = data.events.filter(e => e.id !== remove); save(); paint(); }
    });
  },
  show: () => paint()
};
