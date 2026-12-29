(() => {
  "use strict";

  const KEY = "pippin-subjects-v1";

  const starter = [
    {
      id: "programming",
      name: "Programming",
      description: "Learning programming concepts, logic and problem solving.",
      lessons: []
    },
    {
      id: "web-design",
      name: "Web Design",
      description: "Exploring HTML, CSS, JavaScript and interface design.",
      lessons: []
    },
    {
      id: "mathematics",
      name: "Mathematics",
      description: "Practicing mathematical concepts and applications.",
      lessons: []
    }
  ];

  let subjects;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    subjects = Array.isArray(saved) ? saved : starter;
  } catch {
    subjects = starter;
  }

  let search = "";
  let editing = null;

  const escapeHTML = value => String(value ?? "").replace(
    /[&<>"']/g,
    c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]
  );

  function save() {
    localStorage.setItem(KEY, JSON.stringify(subjects));
  }

  function findHost() {
    return document.querySelector(
      '#panels [data-view="study"], ' +
      '#panels #study, ' +
      '#panels .study-view, ' +
      '#panels [data-screen="study"]'
    );
  }

  function render() {
    const host = document.getElementById("pippin-subject-manager");
    if (!host) return;

    const filtered = subjects.filter(subject =>
      `${subject.name} ${subject.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    host.innerHTML = `
      <section class="subject-heading">
        <div>
          <span class="subject-kicker">YOUR LEARNING LIBRARY</span>
          <h2>My Subjects</h2>
          <p>Organize your learning, one subject at a time.</p>
        </div>
        <button class="subject-primary" data-action="new">
          + ADD SUBJECT
        </button>
      </section>

      <label class="subject-search">
        <span>⌕</span>
        <input
          data-action="search"
          placeholder="Search your subjects..."
          value="${escapeHTML(search)}"
        >
      </label>

      <div class="subject-summary">
        <span>${subjects.length} SUBJECTS</span>
        <span>${subjects.reduce((n, s) => n + (s.lessons || []).length, 0)} LESSONS</span>
      </div>

      <div class="subject-grid">
        ${filtered.map((subject, index) => `
          <article class="subject-card">
            <div class="subject-card-top">
              <span class="subject-number">${String(index + 1).padStart(2, "0")}</span>
              <span class="subject-book">▤</span>
            </div>
            <h3>${escapeHTML(subject.name)}</h3>
            <p>${escapeHTML(subject.description || "A new learning adventure.")}</p>
            <div class="subject-card-bottom">
              <span>${(subject.lessons || []).length} LESSONS</span>
              <div>
                <button data-action="edit" data-id="${escapeHTML(subject.id)}">EDIT</button>
                <button data-action="delete" data-id="${escapeHTML(subject.id)}">DELETE</button>
              </div>
            </div>
          </article>
        `).join("") || `
          <div class="subject-empty">
            <span>▤</span>
            <h3>No subjects found</h3>
            <p>Try another search or create a new subject.</p>
          </div>
        `}
      </div>

      <dialog class="subject-dialog">
        <form class="subject-form">
          <span class="subject-kicker">PIPPIN'S STUDY DESK</span>
          <h3>${editing ? "Edit Subject" : "New Subject"}</h3>

          <label>
            Subject name
            <input name="name" maxlength="70" required
              placeholder="e.g. Information Technology">
          </label>

          <label>
            Description
            <textarea name="description" maxlength="300"
              placeholder="What will you learn in this subject?"></textarea>
          </label>

          <div class="subject-form-actions">
            <button type="button" data-action="cancel">CANCEL</button>
            <button type="submit" class="subject-primary">SAVE SUBJECT</button>
          </div>
        </form>
      </dialog>
    `;

    bind(host);
  }

  function openEditor(id = null) {
    editing = id;
    const host = document.getElementById("pippin-subject-manager");
    const dialog = host.querySelector(".subject-dialog");
    const form = dialog.querySelector("form");
    const subject = subjects.find(item => item.id === id);

    form.elements.name.value = subject?.name || "";
    form.elements.description.value = subject?.description || "";

    dialog.querySelector("h3").textContent =
      subject ? "Edit Subject" : "New Subject";

    dialog.showModal();
    form.elements.name.focus();
  }

  function bind(host) {
    host.querySelectorAll("[data-action]").forEach(button => {
      const action = button.dataset.action;

      if (action === "new") {
        button.addEventListener("click", () => openEditor());
      }

      if (action === "edit") {
        button.addEventListener("click", () => openEditor(button.dataset.id));
      }

      if (action === "delete") {
        button.addEventListener("click", () => {
          const subject = subjects.find(s => s.id === button.dataset.id);
          if (!subject) return;

          if (!confirm(`Delete "${subject.name}"?`)) return;

          subjects = subjects.filter(s => s.id !== subject.id);
          save();
          render();
        });
      }

      if (action === "cancel") {
        button.addEventListener("click", () => {
          host.querySelector(".subject-dialog").close();
        });
      }

      if (action === "search") {
        button.addEventListener("input", () => {
          search = button.value;
          const position = button.selectionStart;
          render();

          const next = host.querySelector('[data-action="search"]');
          next.focus();
          next.setSelectionRange(position, position);
        });
      }
    });

    host.querySelector(".subject-form").addEventListener("submit", event => {
      event.preventDefault();

      const form = event.currentTarget;
      const name = form.elements.name.value.trim();
      const description = form.elements.description.value.trim();

      if (!name) return;

      if (editing) {
        const subject = subjects.find(s => s.id === editing);
        if (subject) {
          subject.name = name;
          subject.description = description;
        }
      } else {
        subjects.push({
          id: "subject-" + Date.now(),
          name,
          description,
          lessons: []
        });
      }

      save();
      host.querySelector(".subject-dialog").close();
      editing = null;
      render();
    });
  }

  function mount() {
    const view = findHost();
    if (!view || document.getElementById("pippin-subject-manager")) return;

    const host = document.createElement("div");
    host.id = "pippin-subject-manager";
    view.appendChild(host);
    render();
  }

  window.PippinSubjects = {
    mount,
    render,
    getAll: () => subjects.map(s => ({ ...s, lessons: [...(s.lessons || [])] })),
    get: id => subjects.find(s => s.id === id) || null,
    create(name, description = "") {
      const subject = {
        id: "subject-" + Date.now(),
        name,
        description,
        lessons: []
      };
      subjects.push(subject);
      save();
      render();
      return subject;
    },
    update(id, changes) {
      const subject = subjects.find(s => s.id === id);
      if (!subject) return false;
      Object.assign(subject, changes);
      save();
      render();
      return true;
    },
    remove(id) {
      subjects = subjects.filter(s => s.id !== id);
      save();
      render();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }

  window.addEventListener("pippin:sectionopen", event => {
    if (event.detail?.view === "study") mount();
  });
})();
