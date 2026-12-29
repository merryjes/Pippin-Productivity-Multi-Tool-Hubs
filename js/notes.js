/* Notes: search, pin, review, edit and delete. */
import { $, esc, viewHead, formatDate, formDialog, toast } from "./ui.js";
import { data, save, claim, makeId, todayKey, checkAchievements } from "./storage.js";

let root;

function paint() {
  const search = $("[type=search]", root).value.trim().toLowerCase();
  const list = data.notes
    .filter(n => !n.deleted && `${n.title} ${n.body}`.toLowerCase().includes(search))
    .sort((a, b) => (!!b.pinned - !!a.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0));
  $(".body", root).innerHTML = list.length ? list.map(n => `
    <article class="card">
      <div class="bar between"><h3>${esc(n.title)}</h3>${n.pinned ? "<small>★ pinned</small>" : ""}</div>
      <p class="pre">${esc(n.body.slice(0, 220))}</p><small>${formatDate(n.date || todayKey())}</small>
      <div class="actions"><button type="button" data-edit="${n.id}">Edit</button><button type="button" data-review="${n.id}">Review</button><button type="button" data-delete="${n.id}">Delete</button></div>
    </article>`).join("") : `<p class="center">${search ? "No matching notes." : "Your notebook is empty. Write your first little note!"}</p>`;
}

export function editNote(id) {
  const note = data.notes.find(n => n.id === id);
  formDialog(note ? "Edit Note" : "New Note", [
    { name: "title", label: "Title", value: note?.title },
    { name: "body", label: "Note", type: "textarea", value: note?.body },
    { name: "pinned", label: "Pin this note", type: "checkbox", value: note?.pinned }
  ], values => {
    if (!values.title && !values.body) { toast("Write something first!"); return false; }
    const details = { ...values, title: values.title || "Untitled note", updatedAt: Date.now() };
    if (note) Object.assign(note, details);
    else data.notes.push({ id: makeId(), date: todayKey(), deleted: false, ...details });
    save(); checkAchievements(); paint();
  });
}

export const notes = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Notes")}
      <div class="bar"><input type="search" placeholder="Search notes..." aria-label="Search notes"><button type="button" class="primary" data-new>+ New</button></div>
      <div class="body"></div>`;
    el.addEventListener("input", paint);
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const { edit, review, delete: remove } = button.dataset;
      if ("new" in button.dataset) editNote();
      if (edit) editNote(edit);
      if (review) { if (!claim(`note-review:${review}`, 10, "Note reviewed!")) toast("Note reviewed! Keep learning."); save(); }
      if (remove && confirm("Move this note to the trash?")) { data.notes.find(n => n.id === remove).deleted = true; save(); paint(); }
    });
  },
  show: () => paint()
};
