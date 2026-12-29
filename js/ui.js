/* Small shared helpers: DOM, events between modules, toasts, dialogs, sound. */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const esc = value => String(value ?? "").replace(/[&<>"']/g,
  c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);

const listeners = {};
export const on = (name, fn) => (listeners[name] ||= []).push(fn);
export const emit = (name, detail) => (listeners[name] || []).forEach(fn => fn(detail));

export function formatDate(key) {
  const date = new Date(`${key}T12:00:00`);
  return Number.isNaN(date.getTime()) ? key : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function toast(message) {
  let box = $("#toasts");
  if (!box) {
    box = Object.assign(document.createElement("div"), { id: "toasts" });
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
  }
  const item = Object.assign(document.createElement("div"), { className: "toast", textContent: message });
  box.appendChild(item);
  while (box.children.length > 2) box.firstElementChild.remove();
  setTimeout(() => item.remove(), 2800);
}

export const viewHead = title => `
  <button type="button" class="handle" aria-label="Close"></button>
  <div class="view-head"><h2>${title}</h2><button type="button" data-home>← Back to Room</button></div>`;

function control({ name, type = "text", value = "", options, required, placeholder = "" }) {
  const attrs = `name="${name}" ${required ? "required" : ""} placeholder="${esc(placeholder)}"`;
  if (type === "textarea") return `<textarea ${attrs} rows="6">${esc(value)}</textarea>`;
  if (type === "select") return `<select ${attrs}>${options.map(([id, label]) =>
    `<option value="${esc(id)}" ${id === value ? "selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
  if (type === "checkbox") return `<input type="checkbox" name="${name}" ${value ? "checked" : ""}>`;
  return `<input type="${type}" ${attrs} value="${esc(value)}">`;
}

/* One pop-up form, used for notes, events, subjects and lessons */
export function formDialog(title, fields, onSave) {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<form class="modal-card" role="dialog" aria-modal="true">
    <h2>${title}</h2>
    ${fields.map(f => `<label>${f.label}${control(f)}</label>`).join("")}
    <div class="row"><button type="submit" class="primary">Save</button><button type="button" data-cancel>Cancel</button></div>
  </form>`;
  const form = $("form", modal);
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-cancel]")) modal.remove(); });
  modal.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); modal.remove(); } });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const values = {};
    fields.forEach(f => {
      const el = form.elements[f.name];
      values[f.name] = f.type === "checkbox" ? el.checked : el.value.trim();
    });
    if (onSave(values) !== false) modal.remove();
  });
  document.body.appendChild(modal);
  form.elements[fields[0].name].focus();
}

export function playSound(name, enabled) {
  if (!enabled) return;
  try { const audio = new Audio(`assets/sounds/${name}.mp3`); audio.volume = .4; audio.play().catch(() => {}); } catch { /* sounds are optional */ }
}
