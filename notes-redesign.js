(() => {
  "use strict";

  const KEY = "pippin-notebook-v2";

  const starterNotes = [
    {
      id: "welcome",
      title: "A little reminder",
      content: "Small progress is still progress. Keep learning, one page at a time!",
      updated: Date.now()
    },
    {
      id: "study",
      title: "Study ideas",
      content: "Break big topics into smaller lessons.\nWrite down questions.\nReview what I learned.",
      updated: Date.now()
    }
  ];

  function loadNotes() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved : starterNotes;
    } catch {
      return starterNotes;
    }
  }

  let notes = loadNotes();
  let selected = notes[0]?.id || null;
  let filter = "";

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  function save() {
    localStorage.setItem(KEY, JSON.stringify(notes));
  }

  function getView() {
    return document.querySelector(
      '#panels [data-view="notes"], #panels #notes, #panels .notes-view'
    );
  }

  function render() {
    const root = document.getElementById("pippin-notebook");
    if (!root) return;

    const current = notes.find(note => note.id === selected);

    root.innerHTML = `
      <section class="notebook-heading">
        <div>
          <span class="notebook-kicker">PIPPIN'S LITTLE LIBRARY</span>
          <h2>My Notebook</h2>
          <p>Your thoughts, ideas and study notes.</p>
        </div>
        <button class="notebook-new" data-action="new">+ NEW NOTE</button>
      </section>

      <div class="notebook-layout">
        <aside class="notebook-list">
          <label class="notebook-search">
            <span>⌕</span>
            <input data-action="search" placeholder="Find a note..." value="${escapeHTML(filter)}">
          </label>

          <div class="notebook-count">${notes.length} NOTES</div>

          <div class="notebook-items">
            ${notes.filter(note =>
              (note.title + " " + note.content).toLowerCase().includes(filter.toLowerCase())
            ).map(note => `
              <button class="notebook-item ${note.id === selected ? "active" : ""}"
                data-action="select" data-id="${escapeHTML(note.id)}">
                <span class="notebook-item-icon">▤</span>
                <span>
                  <strong>${escapeHTML(note.title || "Untitled")}</strong>
                  <small>${escapeHTML(note.content.slice(0, 58) || "Empty note")}</small>
                </span>
              </button>
            `).join("") || '<p class="notebook-empty">No notes found.</p>'}
          </div>
        </aside>

        <article class="notebook-paper">
          ${current ? `
            <div class="notebook-toolbar">
              <span>✦ YOUR PERSONAL SPACE</span>
              <button data-action="delete" data-id="${escapeHTML(current.id)}">DELETE NOTE</button>
            </div>
            <input class="notebook-title" data-action="title"
              value="${escapeHTML(current.title)}" placeholder="Note title...">
            <textarea class="notebook-content" data-action="content"
              placeholder="Start writing your thoughts...">${escapeHTML(current.content)}</textarea>
            <div class="notebook-footer">
              <span>✎ AUTOSAVED LOCALLY</span>
              <span>${current.content.length} CHARACTERS</span>
            </div>
          ` : `
            <div class="notebook-placeholder">
              <span>▤</span>
              <h3>Your notebook is waiting.</h3>
              <p>Create a note to begin writing.</p>
              <button class="notebook-new" data-action="new">CREATE A NOTE</button>
            </div>
          `}
        </article>
      </div>
    `;

    bind(root);
  }

  function bind(root) {
    root.querySelectorAll("[data-action]").forEach(element => {
      const action = element.dataset.action;

      if (action === "new" || action === "select" || action === "delete") {
        element.addEventListener("click", () => {
          if (action === "new") {
            const note = {
              id: "note-" + Date.now(),
              title: "Untitled note",
              content: "",
              updated: Date.now()
            };
            notes.unshift(note);
            selected = note.id;
            filter = "";
          }

          if (action === "select") selected = element.dataset.id;

          if (action === "delete") {
            notes = notes.filter(note => note.id !== element.dataset.id);
            selected = notes[0]?.id || null;
          }

          save();
          render();
        });
      }

      if (action === "search") {
        element.addEventListener("input", () => {
          filter = element.value;
          const position = element.selectionStart;
          render();
          const next = root.querySelector('[data-action="search"]');
          next.focus();
          next.setSelectionRange(position, position);
        });
      }

      if (action === "title" || action === "content") {
        element.addEventListener("input", () => {
          const note = notes.find(item => item.id === selected);
          if (!note) return;

          note[action] = element.value;
          note.updated = Date.now();
          save();

          const footer = root.querySelector(".notebook-footer span:last-child");
          if (footer) {
            footer.textContent = note.content.length + " CHARACTERS";
          }
        });
      }
    });
  }

  function mount() {
    const view = getView();
    if (!view || document.getElementById("pippin-notebook")) return;

    const host = document.createElement("div");
    host.id = "pippin-notebook";
    view.appendChild(host);
    render();
  }

  window.PippinNotebook = {
    mount,
    render,
    getNotes: () => [...notes],
    create: title => {
      const note = {
        id: "note-" + Date.now(),
        title: title || "Untitled note",
        content: "",
        updated: Date.now()
      };
      notes.unshift(note);
      selected = note.id;
      save();
      render();
      return note;
    }
  };

  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("pippin:sectionopen", event => {
    if (event.detail?.view === "notes") mount();
  });
})();
