"use strict";

/* =========================================================
   PIPPIN — COZY PIXEL STUDY LIFE
   Complete JavaScript foundation
   ========================================================= */

const STORAGE_KEY = "pippin-desktop-v2";
const TIMER_KEY = "pippin-timer-v1";

/* ---------------------------------------------------------
   UTILITIES
--------------------------------------------------------- */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const getElement = (...ids) => {
    for (const id of ids) {
        const element = document.getElementById(id);
        if (element) return element;
    }
    return null;
};

const setText = (id, value) => {
    const element = getElement(id);
    if (element) element.textContent = value;
};

const setHTML = (id, value) => {
    const element = getElement(id);
    if (element) element.innerHTML = value;
};

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

const todayKey = () => {
    const date = new Date();
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
};

const makeId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const formatDate = dateString => {
    const date = new Date(`${dateString}T12:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
};

const closeModal = modal => {
    if (!modal) return;
    modal.classList.remove("active", "show", "open");
    modal.setAttribute("aria-hidden", "true");
};

const openModal = modal => {
    if (!modal) return;
    modal.classList.add("active");
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
};

const getModal = id => getElement(id);

/* ---------------------------------------------------------
   DATA
--------------------------------------------------------- */

const defaultData = {
    notes: [],
    events: [],
    courses: [],
    lessons: [],
    journal: [],
    achievements: [],
    inventory: [],
    equippedDecorations: [],
    totalXP: 0,
    spentXP: 0,
    focusMinutes: 0,
    focusDate: todayKey(),
    completedSessions: 0,
    completedLessons: [],
    reviewedNotes: [],
    rewardsClaimed: []
};

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!saved || typeof saved !== "object") {
            return structuredClone(defaultData);
        }

        const data = { ...defaultData, ...saved };

        // Compatibility with older Pippin saves.
        if (!Array.isArray(data.notes)) {
            data.notes = Array.isArray(saved.items) ? saved.items : [];
        }

        [
            "notes",
            "events",
            "courses",
            "lessons",
            "journal",
            "achievements",
            "inventory",
            "equippedDecorations",
            "completedLessons",
            "reviewedNotes",
            "rewardsClaimed"
        ].forEach(key => {
            if (!Array.isArray(data[key])) data[key] = [];
        });

        return data;
    } catch (error) {
        console.warn("Pippin could not load saved data:", error);
        return structuredClone(defaultData);
    }
}

let data = loadData();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Pippin could not save:", error);
        showToast("Couldn't save your changes. Check browser storage.");
    }
}

/* ---------------------------------------------------------
   TOASTS
--------------------------------------------------------- */

function showToast(message, duration = 2600) {
    const container = getElement("toast-container");

    if (!container) {
        console.log(message);
        return;
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/* ---------------------------------------------------------
   NAVIGATION
--------------------------------------------------------- */

const views = ["home", "notes", "calendar", "study", "game"];

function showView(viewName) {
    if (!views.includes(viewName)) return;

    views.forEach(name => {
        const view = getElement(`view-${name}`);
        if (view) {
            view.classList.toggle("active", name === viewName);
            view.hidden = name !== viewName;
        }

        $$(`[data-view="${name}"]`).forEach(button => {
            button.classList.toggle("active", name === viewName);
            if (button.hasAttribute("aria-current")) {
                button.setAttribute(
                    "aria-current",
                    name === viewName ? "page" : "false"
                );
            }
        });
    });

    if (viewName === "home") renderHome();
    if (viewName === "notes") renderNotes();
    if (viewName === "calendar") renderCalendar();
    if (viewName === "study") renderStudyHub();
    if (viewName === "game") renderGame();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", event => {
    const navigation = event.target.closest("[data-view]");
    if (navigation) {
        event.preventDefault();
        showView(navigation.dataset.view);
    }
});

/* ---------------------------------------------------------
   LIVE DATE AND TIME
--------------------------------------------------------- */

function updateClock() {
    const now = new Date();

    const element = getElement("live-datetime");
    if (element) {
        element.textContent = now.toLocaleString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    }

    const dateElement = getElement("home-date");
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
    }
}

updateClock();
setInterval(updateClock, 1000);

/* ---------------------------------------------------------
   BUNNY COMPANION EXPRESSIONS
--------------------------------------------------------- */

const bunnyPoses = [
    "idle",
    "happy",
    "studying",
    "sleeping",
    "waving",
    "excited"
];

function setBunnyPose(pose, speech) {
    if (!bunnyPoses.includes(pose)) pose = "idle";

    const bunny = getElement("room-bunny-image");
    const floatingBunny = getElement(
        "companion-bunny-image",
        "floating-bunny-image"
    );

    [bunny, floatingBunny].forEach(image => {
        if (!image) return;

        image.dataset.pose = pose;
        image.classList.remove(
            ...bunnyPoses.map(name => `pose-${name}`)
        );
        image.classList.add(`pose-${pose}`);
        image.src = `assets/characters/bunny/bunny-${pose}.png`;
    });

    // Sleeping moves Pippin from the rug to the bed.
    getElement("room-bunny-btn")?.classList.toggle(
        "sleeping",
        pose === "sleeping"
    );

    const speechElement = getElement("bunny-speech");
    if (speechElement && speech) {
        speechElement.textContent = speech;
    }
}

/* ---------------------------------------------------------
   ROOM INTERACTIONS
--------------------------------------------------------- */

function handleRoomAction(action) {
    switch (action) {
        case "notes":
            showView("notes");
            break;

        case "focus":
            openFocusModal();
            break;

        case "study":
            showView("study");
            break;

        case "calendar":
            showView("calendar");
            break;

        default:
            return;
    }
}

document.addEventListener("click", event => {
    const roomAction = event.target.closest("[data-room-action]");
    if (roomAction) {
        handleRoomAction(roomAction.dataset.roomAction);
    }
});

/* ---------------------------------------------------------
   NOTES
--------------------------------------------------------- */

let editingNoteId = null;

function getActiveNotes() {
    return data.notes.filter(note => !note.deleted);
}

function renderNotes() {
    const grid = getElement("notes-grid");
    const searchInput = getElement("notes-search");
    const search = (searchInput?.value || "").toLowerCase().trim();

    const notes = getActiveNotes().filter(note => {
        const title = (note.title || "").toLowerCase();
        const body = (note.body || "").toLowerCase();
        return title.includes(search) || body.includes(search);
    });

    setText("notes-search-count", `${notes.length} notes`);

    if (!grid) return;

    if (!notes.length) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📔</div>
                <h3>${search ? "No matching notes" : "Your notebook is empty"}</h3>
                <p>${search
                    ? "Try another search."
                    : "Create your first little note!"}</p>
            </div>
        `;
        return;
    }

    const sorted = [...notes].sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    grid.innerHTML = sorted.map(note => `
        <article class="note-card pixel-panel"
            data-note-card="${escapeHTML(note.id)}">
            <div class="note-card-header">
                <h3>${escapeHTML(note.title || "Untitled note")}</h3>
                ${note.pinned ? '<span title="Pinned">📌</span>' : ""}
            </div>
            <p>${escapeHTML(note.body || "").slice(0, 220)}</p>
            <small>${formatDate(note.date || todayKey())}</small>
            <div class="note-card-actions">
                <button type="button" data-note-edit="${escapeHTML(note.id)}">
                    Edit
                </button>
                <button type="button" data-note-review="${escapeHTML(note.id)}">
                    Review
                </button>
                <button type="button" data-note-delete="${escapeHTML(note.id)}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

function openNoteEditor(noteId = null) {
    editingNoteId = noteId;

    const note = noteId
        ? data.notes.find(item => item.id === noteId)
        : null;

    const modal = getModal("item-modal");
    const form = getElement("item-form");

    if (!modal || !form) {
        showToast("The note editor could not be found.");
        return;
    }

    form.reset();

    setText("item-modal-title", note ? "Edit Note" : "New Note");

    const idField = getElement("item-id");
    const typeField = getElement("item-type");
    const titleField = getElement("item-title");
    const bodyField = getElement("item-body");
    const pinnedField = getElement("item-pinned");

    if (idField) idField.value = note?.id || "";
    if (typeField) typeField.value = "note";
    if (titleField) titleField.value = note?.title || "";
    if (bodyField) bodyField.value = note?.body || "";
    if (pinnedField) pinnedField.checked = !!note?.pinned;

    openModal(modal);
}

function saveNote(event) {
    event.preventDefault();

    const titleField = getElement("item-title");
    const bodyField = getElement("item-body");
    const pinnedField = getElement("item-pinned");

    const title = titleField?.value.trim() || "";
    const body = bodyField?.value.trim() || "";

    if (!title && !body) {
        showToast("Write something before saving!");
        return;
    }

    const existing = data.notes.find(note => note.id === editingNoteId);

    if (existing) {
        existing.title = title || "Untitled note";
        existing.body = body;
        existing.pinned = !!pinnedField?.checked;
        existing.updatedAt = Date.now();
    } else {
        data.notes.push({
            id: makeId(),
            title: title || "Untitled note",
            body,
            pinned: !!pinnedField?.checked,
            date: todayKey(),
            updatedAt: Date.now(),
            deleted: false
        });
    }

    saveData();
    closeModal(getModal("item-modal"));
    renderNotes();
    renderHome();
    showToast(existing ? "Note updated!" : "New note saved!");
    checkAchievements();
}

function deleteNote(noteId) {
    const note = data.notes.find(item => item.id === noteId);
    if (!note) return;

    note.deleted = true;
    saveData();
    renderNotes();
    renderHome();
    showToast("Note moved to trash.");
}

function reviewNote(noteId) {
    const note = data.notes.find(item => item.id === noteId);
    if (!note) return;

    const rewardKey = `note-review:${noteId}`;

    if (!data.rewardsClaimed.includes(rewardKey)) {
        data.rewardsClaimed.push(rewardKey);
        addXP(10, "Note reviewed!");
    }

    note.lastReviewed = Date.now();
    if (!data.reviewedNotes.includes(noteId)) {
        data.reviewedNotes.push(noteId);
    }

    saveData();
    showToast("Note reviewed! Keep learning.");
}

document.addEventListener("input", event => {
    if (event.target.id === "notes-search") renderNotes();
});

document.addEventListener("submit", event => {
    if (event.target.id === "item-form") saveNote(event);
});

document.addEventListener("click", event => {
    const edit = event.target.closest("[data-note-edit]");
    const review = event.target.closest("[data-note-review]");
    const remove = event.target.closest("[data-note-delete]");

    if (edit) openNoteEditor(edit.dataset.noteEdit);
    if (review) reviewNote(review.dataset.noteReview);

    if (remove && confirm("Move this note to the trash?")) {
        deleteNote(remove.dataset.noteDelete);
    }

    if (event.target.closest('[data-create="note"]')) {
        openNoteEditor();
    }
});

/* ---------------------------------------------------------
   CALENDAR
--------------------------------------------------------- */

let calendarDate = new Date();
let selectedDate = todayKey();
let editingEventId = null;

function dateKey(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

function renderCalendar() {
    const grid = getElement("calendar-grid");
    const label = getElement("calendar-month-label");

    if (!grid) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    if (label) {
        label.textContent = calendarDate.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric"
        });
    }

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = "";

    for (let i = 0; i < firstDay; i++) {
        html += `<div class="calendar-day empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const key = dateKey(year, month, day);
        const events = data.events.filter(item => item.date === key);

        const classes = [
            "calendar-day",
            key === todayKey() ? "today" : "",
            key === selectedDate ? "selected" : "",
            events.length ? "has-events" : ""
        ].filter(Boolean).join(" ");

        html += `
            <button type="button" class="${classes}"
                data-calendar-date="${key}">
                <span>${day}</span>
                ${events.length
                    ? `<small>${events.length} event${events.length > 1 ? "s" : ""}</small>`
                    : ""}
            </button>
        `;
    }

    grid.innerHTML = html;
    renderSelectedDateEvents();
}

function renderSelectedDateEvents() {
    const container = getElement(
        "selected-date-events",
        "calendar-events",
        "selected-events"
    );

    setText("selected-date-heading", formatDate(selectedDate));

    if (!container) return;

    const events = data.events.filter(item => item.date === selectedDate);

    if (!events.length) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No plans for this day yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = events.map(item => `
        <article class="calendar-event pixel-panel">
            <div>
                <strong>${escapeHTML(item.title)}</strong>
                <p>${escapeHTML(item.description || "")}</p>
                <small>${escapeHTML(item.time || "All day")}</small>
            </div>
            <div class="event-actions">
                <button type="button" data-event-edit="${escapeHTML(item.id)}">
                    Edit
                </button>
                <button type="button" data-event-delete="${escapeHTML(item.id)}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

function openEventEditor(eventId = null) {
    editingEventId = eventId;

    const eventItem = eventId
        ? data.events.find(item => item.id === eventId)
        : null;

    const form = getElement("calendar-form");
    const modal = getModal("calendar-modal");

    if (!form || !modal) {
        showToast("Calendar editor could not be found.");
        return;
    }

    form.reset();

    const id = getElement("calendar-event-id", "event-id");
    const title = getElement("calendar-event-title", "event-title");
    const description = getElement(
        "calendar-event-description",
        "event-description"
    );
    const date = getElement("calendar-event-date", "event-date");
    const time = getElement("calendar-event-time", "event-time");

    if (id) id.value = eventItem?.id || "";
    if (title) title.value = eventItem?.title || "";
    if (description) description.value = eventItem?.description || "";
    if (date) date.value = eventItem?.date || selectedDate;
    if (time) time.value = eventItem?.time || "";

    openModal(modal);
}

function saveEvent(event) {
    event.preventDefault();

    const title = getElement("calendar-event-title", "event-title");
    const description = getElement(
        "calendar-event-description",
        "event-description"
    );
    const date = getElement("calendar-event-date", "event-date");
    const time = getElement("calendar-event-time", "event-time");

    if (!title?.value.trim() || !date?.value) {
        showToast("Please enter an event title and date.");
        return;
    }

    const existing = data.events.find(item => item.id === editingEventId);

    const details = {
        title: title.value.trim(),
        description: description?.value.trim() || "",
        date: date.value,
        time: time?.value || ""
    };

    if (existing) {
        Object.assign(existing, details);
    } else {
        data.events.push({ id: makeId(), ...details });
    }

    selectedDate = details.date;
    calendarDate = new Date(`${selectedDate}T12:00:00`);

    saveData();
    closeModal(getModal("calendar-modal"));
    renderCalendar();
    renderHome();
    showToast(existing ? "Event updated!" : "Event added!");
}

function deleteEvent(eventId) {
    data.events = data.events.filter(item => item.id !== eventId);
    saveData();
    renderCalendar();
    renderHome();
    showToast("Event deleted.");
}

getElement("prev-month")?.addEventListener("click", () => {
    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

getElement("next-month")?.addEventListener("click", () => {
    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

document.addEventListener("click", event => {
    const dateButton = event.target.closest("[data-calendar-date]");
    const editButton = event.target.closest("[data-event-edit]");
    const deleteButton = event.target.closest("[data-event-delete]");

    if (dateButton) {
        selectedDate = dateButton.dataset.calendarDate;
        renderCalendar();
    }

    if (editButton) {
        openEventEditor(editButton.dataset.eventEdit);
    }

    if (deleteButton && confirm("Delete this event?")) {
        deleteEvent(deleteButton.dataset.eventDelete);
    }

    if (
        event.target.closest("#add-event-btn") ||
        event.target.closest("[data-create='event']")
    ) {
        openEventEditor();
    }
});

document.addEventListener("submit", event => {
    if (event.target.id === "calendar-form") saveEvent(event);
});

/* ---------------------------------------------------------
   STUDY HUB — COURSES
--------------------------------------------------------- */

let editingCourseId = null;
let activeCourseFilter = "all";

function renderCourses() {
    const grid = getElement("courses-grid");
    const courses = data.courses;

    setText("course-count", courses.length);
    setText("course-count-home", courses.length);

    if (!grid) return;

    if (!courses.length) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📚</div>
                <h3>Your study shelf is waiting</h3>
                <p>Add a subject to start organizing your lessons.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = courses.map(course => {
        const lessonCount = data.lessons.filter(
            lesson => lesson.courseId === course.id
        ).length;

        const completedCount = data.lessons.filter(
            lesson => lesson.courseId === course.id &&
                data.completedLessons.includes(lesson.id)
        ).length;

        return `
            <article class="course-card pixel-panel">
                <h3>${escapeHTML(course.name)}</h3>
                <p>${escapeHTML(course.description || "Your study subject")}</p>
                <small>${lessonCount} lessons · ${completedCount} completed</small>
                <div class="course-actions">
                    <button type="button" data-course-view="${escapeHTML(course.id)}">
                        View lessons
                    </button>
                    <button type="button" data-course-edit="${escapeHTML(course.id)}">
                        Edit
                    </button>
                    <button type="button" data-course-delete="${escapeHTML(course.id)}">
                        Delete
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

function openCourseEditor(courseId = null) {
    editingCourseId = courseId;

    const course = courseId
        ? data.courses.find(item => item.id === courseId)
        : null;

    const form = getElement("course-form");
    const modal = getModal("course-modal");

    if (!form || !modal) {
        showToast("Course editor could not be found.");
        return;
    }

    form.reset();

    const name = getElement("course-name");
    const description = getElement("course-description");

    if (name) name.value = course?.name || "";
    if (description) description.value = course?.description || "";

    openModal(modal);
}

function saveCourse(event) {
    event.preventDefault();

    const name = getElement("course-name");
    const description = getElement("course-description");

    if (!name?.value.trim()) {
        showToast("Give your subject a name first!");
        return;
    }

    const existing = data.courses.find(item => item.id === editingCourseId);

    if (existing) {
        existing.name = name.value.trim();
        existing.description = description?.value.trim() || "";
    } else {
        data.courses.push({
            id: makeId(),
            name: name.value.trim(),
            description: description?.value.trim() || "",
            createdAt: Date.now()
        });
    }

    saveData();
    closeModal(getModal("course-modal"));
    renderStudyHub();
    renderHome();
    showToast(existing ? "Subject updated!" : "Subject added!");
    checkAchievements();
}

function deleteCourse(courseId) {
    const course = data.courses.find(item => item.id === courseId);
    if (!course) return;

    data.courses = data.courses.filter(item => item.id !== courseId);

    const lessonIds = data.lessons
        .filter(item => item.courseId === courseId)
        .map(item => item.id);

    data.lessons = data.lessons.filter(
        item => item.courseId !== courseId
    );

    data.completedLessons = data.completedLessons.filter(
        id => !lessonIds.includes(id)
    );

    saveData();
    renderStudyHub();
    renderHome();
    showToast("Subject and its lessons deleted.");
}

/* ---------------------------------------------------------
   STUDY HUB — LESSONS
--------------------------------------------------------- */

let editingLessonId = null;

function renderLessons(courseId = activeCourseFilter) {
    const container = getElement("lessons-grid", "lessons-list");
    const lessons = data.lessons.filter(lesson =>
        courseId === "all" || lesson.courseId === courseId
    );

    setText("lesson-count", lessons.length);

    if (!container) return;

    if (!lessons.length) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No lessons here yet. Add one to begin!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = lessons.map(lesson => {
        const completed = data.completedLessons.includes(lesson.id);

        const course = data.courses.find(
            item => item.id === lesson.courseId
        );

        return `
            <article class="lesson-card pixel-panel">
                <div>
                    <h3>${escapeHTML(lesson.title)}</h3>
                    <small>${escapeHTML(course?.name || "Unknown subject")}</small>
                    <p>${escapeHTML((lesson.content || "").slice(0, 150))}</p>
                </div>
                <div class="lesson-actions">
                    <button type="button" data-lesson-open="${escapeHTML(lesson.id)}">
                        Study
                    </button>
                    <button type="button" data-lesson-edit="${escapeHTML(lesson.id)}">
                        Edit
                    </button>
                    <button type="button" data-lesson-complete="${escapeHTML(lesson.id)}">
                        ${completed ? "Completed ✓" : "Mark complete"}
                    </button>
                    <button type="button" data-lesson-delete="${escapeHTML(lesson.id)}">
                        Delete
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

function openLessonEditor(lessonId = null) {
    editingLessonId = lessonId;

    const lesson = lessonId
        ? data.lessons.find(item => item.id === lessonId)
        : null;

    const form = getElement("lesson-form");
    const modal = getModal("lesson-modal");

    if (!form || !modal) {
        showToast("Lesson editor could not be found.");
        return;
    }

    form.reset();

    const title = getElement("lesson-title");
    const content = getElement("lesson-content");
    const courseSelect = getElement("lesson-course");

    if (title) title.value = lesson?.title || "";
    if (content) content.value = lesson?.content || "";

    if (courseSelect) {
        courseSelect.innerHTML = data.courses.map(course => `
            <option value="${escapeHTML(course.id)}">
                ${escapeHTML(course.name)}
            </option>
        `).join("");

        courseSelect.value = lesson?.courseId || data.courses[0]?.id || "";
    }

    openModal(modal);
}

function saveLesson(event) {
    event.preventDefault();

    const title = getElement("lesson-title");
    const content = getElement("lesson-content");
    const course = getElement("lesson-course");

    if (!title?.value.trim() || !course?.value) {
        showToast("Add a lesson title and choose a subject.");
        return;
    }

    const existing = data.lessons.find(
        item => item.id === editingLessonId
    );

    const details = {
        title: title.value.trim(),
        content: content?.value.trim() || "",
        courseId: course.value
    };

    if (existing) {
        Object.assign(existing, details);
    } else {
        data.lessons.push({ id: makeId(), ...details });
    }

    saveData();
    closeModal(getModal("lesson-modal"));
    renderStudyHub();
    showToast(existing ? "Lesson updated!" : "Lesson saved!");
}

function completeLesson(lessonId) {
    const lesson = data.lessons.find(item => item.id === lessonId);
    if (!lesson) return;

    if (data.completedLessons.includes(lessonId)) {
        showToast("This lesson is already completed!");
        return;
    }

    data.completedLessons.push(lessonId);

    const rewardKey = `lesson:${lessonId}`;

    if (!data.rewardsClaimed.includes(rewardKey)) {
        data.rewardsClaimed.push(rewardKey);
        addXP(10, "Lesson completed!");
    }

    saveData();
    renderStudyHub();
    renderGame();
    showToast("Lesson completed! +10 XP");
}

function deleteLesson(lessonId) {
    data.lessons = data.lessons.filter(item => item.id !== lessonId);
    data.completedLessons = data.completedLessons.filter(
        id => id !== lessonId
    );

    saveData();
    renderStudyHub();
    showToast("Lesson deleted.");
}

/* ---------------------------------------------------------
   STUDY HUB — MAIN RENDER
--------------------------------------------------------- */

function renderFlashcardPreview() {
    const count = data.lessons.length;
    setText("flashcard-count", count);

    const preview = getElement("flashcard-preview");

    if (preview) {
        preview.textContent = count
            ? `${count} lesson${count === 1 ? "" : "s"} ready for review`
            : "Add lessons to create your flashcard collection.";
    }
}

function renderStudyHub() {
    renderCourses();
    renderLessons();
    renderFlashcardPreview();

    setText("course-count", data.courses.length);
    setText("lesson-count", data.lessons.length);
}

function openLesson(lessonId) {
    const lesson = data.lessons.find(item => item.id === lessonId);
    if (!lesson) return;

    showView("study");
    openQuizForLesson(lesson);
}

/* ---------------------------------------------------------
   QUIZ
--------------------------------------------------------- */

let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswers = [];

function parseQuizQuestions(lessons) {
    const questions = [];

    lessons.forEach(lesson => {
        const blocks = (lesson.content || "")
            .split(/\n\s*\n/)
            .map(block => block.trim())
            .filter(Boolean);

        blocks.forEach(block => {
            const question = block.match(/(?:Q|Question)\s*:\s*(.+)/i);
            const answer = block.match(/(?:A|Answer)\s*:\s*(.+)/i);

            if (question && answer) {
                questions.push({
                    question: question[1].trim(),
                    answer: answer[1].trim(),
                    lessonId: lesson.id
                });
            }
        });
    });

    return questions;
}

function openQuizForLesson(lesson) {
    quizQuestions = parseQuizQuestions([lesson]);
    quizIndex = 0;
    quizScore = 0;
    quizAnswers = [];

    openModal(getModal("quiz-modal"));

    if (!quizQuestions.length) {
        setHTML("quiz-content", `
            <div class="empty-state">
                <h3>No quiz questions found</h3>
                <p>Add questions to your lesson using this format:</p>
                <p><strong>Q:</strong> Your question?</p>
                <p><strong>A:</strong> Your answer.</p>
                <button type="button" id="quiz-close-empty">Close</button>
            </div>
        `);
        return;
    }

    renderQuizQuestion();
}

function startQuiz() {
    quizQuestions = parseQuizQuestions(data.lessons);
    quizIndex = 0;
    quizScore = 0;
    quizAnswers = [];

    if (!quizQuestions.length) {
        showToast("Add Q: and A: pairs to your lesson content first.");
        return;
    }

    openModal(getModal("quiz-modal"));
    renderQuizQuestion();
}

function renderQuizQuestion() {
    const container = getElement("quiz-content");
    if (!container) return;

    if (quizIndex >= quizQuestions.length) {
        renderQuizResult();
        return;
    }

    const item = quizQuestions[quizIndex];

    container.innerHTML = `
        <div class="quiz-progress">
            Question ${quizIndex + 1} of ${quizQuestions.length}
        </div>
        <h3>${escapeHTML(item.question)}</h3>
        <form id="quiz-answer-form">
            <input id="quiz-answer-input"
                type="text"
                placeholder="Type your answer..."
                autocomplete="off"
                required>
            <button type="submit">Check answer</button>
        </form>
        <p id="quiz-feedback"></p>
    `;

    getElement("quiz-answer-input")?.focus();
}

function normalizeAnswer(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[.,!?;:]/g, "")
        .replace(/\s+/g, " ");
}

function submitQuizAnswer(event) {
    event.preventDefault();

    const input = getElement("quiz-answer-input");
    const item = quizQuestions[quizIndex];

    if (!input || !item) return;

    const correct = normalizeAnswer(input.value) ===
        normalizeAnswer(item.answer);

    if (correct) quizScore++;

    quizAnswers.push({
        question: item.question,
        correct,
        answer: item.answer
    });

    const container = getElement("quiz-content");

    if (container) {
        container.innerHTML = `
            <div class="quiz-feedback ${correct ? "correct" : "incorrect"}">
                <h3>${correct ? "Correct! ✨" : "Not quite yet."}</h3>
                <p>Answer: ${escapeHTML(item.answer)}</p>
                <button type="button" id="quiz-next-btn">
                    ${quizIndex === quizQuestions.length - 1
                        ? "See results"
                        : "Next question"}
                </button>
            </div>
        `;
    }

    if (correct) setBunnyPose("happy", "You got it!");
}

function renderQuizResult() {
    const container = getElement("quiz-content");
    if (!container) return;

    const percentage = Math.round(
        (quizScore / quizQuestions.length) * 100
    );

    const rewardKey = `quiz:${quizQuestions
        .map(item => item.lessonId)
        .sort()
        .join("-")}`;

    let reward = 0;

    if (
        percentage === 100 &&
        !data.rewardsClaimed.includes(rewardKey)
    ) {
        data.rewardsClaimed.push(rewardKey);
        reward = 15;
        addXP(reward, "Perfect quiz!");
    }

    saveData();

    container.innerHTML = `
        <div class="quiz-result">
            <h2>Quiz complete!</h2>
            <div class="quiz-score">${quizScore}/${quizQuestions.length}</div>
            <p>${percentage}% correct</p>
            <p>${reward ? "+15 XP earned!" : "Keep practicing!"}</p>
            <button type="button" id="quiz-restart-btn">Try again</button>
            <button type="button" id="quiz-close-btn">Close</button>
        </div>
    `;
}

/* ---------------------------------------------------------
   FLASHCARDS
--------------------------------------------------------- */

let flashcards = [];
let flashcardIndex = 0;
let flashcardRevealed = false;

function startFlashcards() {
    flashcards = data.lessons
        .filter(lesson => lesson.content?.trim())
        .map(lesson => ({
            title: lesson.title,
            content: lesson.content,
            courseId: lesson.courseId
        }));

    if (!flashcards.length) {
        showToast("Add some lesson content to make flashcards!");
        return;
    }

    flashcardIndex = 0;
    flashcardRevealed = false;

    openModal(getModal("flashcards-modal"));
    renderFlashcard();
}

function renderFlashcard() {
    const container = getElement("flashcards-content");
    if (!container) return;

    const card = flashcards[flashcardIndex];
    if (!card) return;

    container.innerHTML = `
        <div class="flashcard">
            <small>Card ${flashcardIndex + 1} of ${flashcards.length}</small>
            <h3>${escapeHTML(card.title)}</h3>
            <div class="flashcard-answer">
                ${flashcardRevealed
                    ? escapeHTML(card.content)
                    : "Think about what you remember..."}
            </div>
            <button type="button" id="flashcard-reveal-btn">
                ${flashcardRevealed ? "Hide answer" : "Reveal answer"}
            </button>
            <div class="flashcard-navigation">
                <button type="button" id="flashcard-prev-btn">Previous</button>
                <button type="button" id="flashcard-next-btn">Next</button>
            </div>
        </div>
    `;
}

/* ---------------------------------------------------------
   KNOWLEDGE JOURNAL
--------------------------------------------------------- */

function renderJournal() {
    const container = getElement("journal-history");
    if (!container) return;

    const entries = [...data.journal].reverse();

    if (!entries.length) {
        container.innerHTML = "<p>Your reflections will appear here.</p>";
        return;
    }

    container.innerHTML = entries.map(entry => `
        <article class="journal-entry">
            <small>${formatDate(entry.date)}</small>
            <p>${escapeHTML(entry.text)}</p>
        </article>
    `).join("");
}

function saveJournalEntry() {
    const textarea = getElement("journal-entry");
    const text = textarea?.value.trim() || "";

    if (text.length < 15) {
        showToast("Write a little more about what you learned.");
        return;
    }

    const entry = {
        id: makeId(),
        date: todayKey(),
        text,
        createdAt: Date.now()
    };

    data.journal.push(entry);

    // One journal XP reward per day to prevent repeated farming.
    const rewardKey = `journal:${todayKey()}`;

    if (!data.rewardsClaimed.includes(rewardKey)) {
        data.rewardsClaimed.push(rewardKey);
        addXP(10, "Reflection saved!");
    }

    saveData();

    if (textarea) textarea.value = "";

    renderJournal();
    renderGame();
    showToast("Reflection saved. Good work!");
}

/* ---------------------------------------------------------
   XP AND LEVELS
--------------------------------------------------------- */

const levels = [
    { name: "Bunbun", xp: 0 },
    { name: "Little Learner", xp: 100 },
    { name: "Curious Bun", xp: 300 },
    { name: "Wise Bun", xp: 600 },
    { name: "Dreamkeeper", xp: 1000 }
];

function getCurrentLevel(xp = data.totalXP) {
    let current = levels[0];

    for (const level of levels) {
        if (xp >= level.xp) current = level;
    }

    return current;
}

function getNextLevel(xp = data.totalXP) {
    return levels.find(level => level.xp > xp) || null;
}

function renderXP() {
    const xp = data.totalXP;
    const current = getCurrentLevel(xp);
    const next = getNextLevel(xp);

    const progress = next
        ? Math.min(100, ((xp - current.xp) /
            (next.xp - current.xp)) * 100)
        : 100;

    [
        "sidebar-level",
        "game-level",
        "home-level"
    ].forEach(id => setText(id, current.name));

    [
        "sidebar-xp-text",
        "game-total-xp",
        "home-total-xp",
        "xp-total"
    ].forEach(id => setText(id, `${xp} XP`));

    [
        "sidebar-xp-bar",
        "game-xp-bar",
        "game-xp-stat",
        "home-xp-bar"
    ].forEach(id => {
        const bar = getElement(id);
        if (bar) bar.style.width = `${progress}%`;
    });

    setText(
        "next-level-text",
        next
            ? `${next.xp - xp} XP until ${next.name}`
            : "You've reached the highest level!"
    );
}

function addXP(amount, reason = "XP earned!") {
    if (!Number.isFinite(amount) || amount <= 0) return;

    data.totalXP += amount;
    saveData();
    renderXP();
    checkAchievements();

    showToast(`+${amount} XP — ${reason}`);
}

/* ---------------------------------------------------------
   ACHIEVEMENTS
--------------------------------------------------------- */

const achievementDefinitions = [
    {
        id: "first-note",
        title: "First Page",
        description: "Create your first note.",
        check: () => getActiveNotes().length >= 1
    },
    {
        id: "first-course",
        title: "New Subject",
        description: "Add your first course.",
        check: () => data.courses.length >= 1
    },
    {
        id: "first-lesson",
        title: "Study Begins",
        description: "Complete your first lesson.",
        check: () => data.completedLessons.length >= 1
    },
    {
        id: "first-session",
        title: "Focus Mode",
        description: "Complete a focus session.",
        check: () => data.completedSessions >= 1
    },
    {
        id: "first-reflection",
        title: "Little Thinker",
        description: "Write your first reflection.",
        check: () => data.journal.length >= 1
    },
    {
        id: "xp-100",
        title: "Growing Knowledge",
        description: "Earn 100 XP.",
        check: () => data.totalXP >= 100
    },
    {
        id: "xp-300",
        title: "Curious Mind",
        description: "Earn 300 XP.",
        check: () => data.totalXP >= 300
    },
    {
        id: "xp-600",
        title: "Wise Learner",
        description: "Earn 600 XP.",
        check: () => data.totalXP >= 600
    }
];

function checkAchievements() {
    achievementDefinitions.forEach(achievement => {
        if (
            achievement.check() &&
            !data.achievements.includes(achievement.id)
        ) {
            data.achievements.push(achievement.id);
            showToast(`Achievement unlocked: ${achievement.title}!`);
        }
    });

    saveData();
    renderAchievements();
}

function renderAchievements() {
    const container = getElement("achievements-grid");
    setText("achievement-count", data.achievements.length);

    if (!container) return;

    container.innerHTML = achievementDefinitions.map(achievement => {
        const unlocked = data.achievements.includes(achievement.id);

        return `
            <article class="achievement-card ${unlocked ? "unlocked" : "locked"}">
                <div class="achievement-icon">${unlocked ? "🏆" : "🔒"}</div>
                <h3>${escapeHTML(achievement.title)}</h3>
                <p>${escapeHTML(achievement.description)}</p>
            </article>
        `;
    }).join("");
}

/* ---------------------------------------------------------
   INVENTORY AND DECORATIONS
--------------------------------------------------------- */

const shopItems = [
    {
        id: "pink-bow",
        name: "Pink Bow",
        type: "accessory",
        cost: 50,
        icon: "🎀"
    },
    {
        id: "flower-crown",
        name: "Flower Crown",
        type: "accessory",
        cost: 80,
        icon: "🌸"
    },
    {
        id: "round-glasses",
        name: "Round Glasses",
        type: "accessory",
        cost: 60,
        icon: "👓"
    },
    {
        id: "little-books",
        name: "Book Stack",
        type: "decoration",
        cost: 100,
        icon: "📚"
    },
    {
        id: "tiny-plant",
        name: "Tiny Plant",
        type: "decoration",
        cost: 75,
        icon: "🪴"
    },
    {
        id: "star-lamp",
        name: "Star Lamp",
        type: "decoration",
        cost: 120,
        icon: "💡"
    }
];

let inventoryFilter = "all";

function renderInventory() {
    setText("xp-balance", `${data.totalXP - data.spentXP} XP to spend`);

    const container = getElement("inventory-grid");
    if (!container) return;

    const visibleItems = shopItems.filter(item =>
        inventoryFilter === "all" || item.type === inventoryFilter
    );

    container.innerHTML = visibleItems.map(item => {
        const owned = data.inventory.includes(item.id);
        const equipped = data.equippedDecorations.includes(item.id);

        return `
            <article class="inventory-card">
                <div class="inventory-icon">${item.icon}</div>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${item.cost} XP</p>
                ${
                    owned
                        ? `<button type="button" data-item-equip="${item.id}">
                            ${equipped ? "Unequip" : "Equip"}
                           </button>`
                        : `<button type="button" data-item-buy="${item.id}">
                            Buy
                           </button>`
                }
            </article>
        `;
    }).join("");
}

function buyItem(itemId) {
    const item = shopItems.find(entry => entry.id === itemId);
    if (!item || data.inventory.includes(itemId)) return;

    if (data.totalXP - data.spentXP < item.cost) {
        showToast("You need more XP for this item.");
        return;
    }

    data.spentXP += item.cost;
    data.inventory.push(itemId);

    saveData();
    renderXP();
    renderInventory();
    showToast(`${item.name} added to your collection!`);
}

function toggleEquipItem(itemId) {
    if (!data.inventory.includes(itemId)) return;

    if (data.equippedDecorations.includes(itemId)) {
        data.equippedDecorations =
            data.equippedDecorations.filter(id => id !== itemId);
    } else {
        data.equippedDecorations.push(itemId);
    }

    saveData();
    renderInventory();
    renderRoomDecorations();
}

const accessoryImages = {
    "pink-bow": "bow",
    "flower-crown": "flower-crown",
    "round-glasses": "glasses"
};

function renderAccessories() {
    const bunny = getElement("room-bunny-btn");
    if (!bunny) return;

    Object.entries(accessoryImages).forEach(([itemId, file]) => {
        let image = getElement(`accessory-${itemId}`);

        if (!image) {
            image = document.createElement("img");
            image.id = `accessory-${itemId}`;
            image.className = `accessory accessory-${file}`;
            image.src = `assets/objects/${file}.png`;
            image.alt = "";
            bunny.appendChild(image);
        }

        image.hidden = !data.equippedDecorations.includes(itemId);
    });
}

/* Day 6AM–6PM, night otherwise */
function updateRoomMood() {
    const background = getElement("room-background");
    if (!background) return;

    const hour = new Date().getHours();
    const name = hour >= 6 && hour < 18 ? "bedroom-day" : "bedroom-night";
    const path = `assets/backgrounds/${name}.png`;

    if (background.getAttribute("src") !== path) {
        background.setAttribute("src", path);
    }
}

function renderRoomDecorations() {
    renderAccessories();

    const layer = getElement("room-decoration-layer");
    if (!layer) return;

    layer.innerHTML = data.equippedDecorations.map(itemId => {
        const item = shopItems.find(entry => entry.id === itemId);
        if (!item || item.type !== "decoration") return "";

        return `<span class="room-decoration" title="${escapeHTML(item.name)}">${item.icon}</span>`;
    }).join("");
}

/* ---------------------------------------------------------
   GAME / PROFILE VIEW
--------------------------------------------------------- */

function renderGame() {
    renderXP();
    renderAchievements();
    renderInventory();
    renderJournal();

    setText("game-sessions", data.completedSessions);
    setText("session-count", data.completedSessions);
    setText("focus-count", data.completedSessions);
    setText("game-focus-minutes", data.focusMinutes);
    setText("game-completed-lessons", data.completedLessons.length);
}

/* ---------------------------------------------------------
   HOME DASHBOARD
--------------------------------------------------------- */

function renderHome() {
    const activeNotes = getActiveNotes();

    setText("notes-count", activeNotes.length);
    setText("focus-count", data.completedSessions);
    setText("course-count-home", data.courses.length);

    renderXP();
    renderRoomDecorations();

    const container = getElement("home-today-events");

    if (container) {
        const events = data.events
            .filter(item => item.date === todayKey())
            .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

        container.innerHTML = events.length
            ? events.map(item => `
                <article class="today-event">
                    <strong>${escapeHTML(item.title)}</strong>
                    <small>${escapeHTML(item.time || "All day")}</small>
                </article>
            `).join("")
            : "<p>No plans for today. Enjoy your cozy day!</p>";
    }
}

/* ---------------------------------------------------------
   POMODORO TIMER
--------------------------------------------------------- */

let timerDuration = 25 * 60;
let timerRemaining = timerDuration;
let timerDeadline = null;
let timerInterval = null;
let timerRunning = false;
let timerMode = "Focus";

function formatTimer(seconds) {
    const safe = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(safe / 60);
    const remainingSeconds = safe % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function renderTimer() {
    const timer = getElement("timer");
    if (timer) timer.textContent = formatTimer(timerRemaining);

    setText("companion-mini-timer", formatTimer(timerRemaining));
    setText("mini-timer", formatTimer(timerRemaining));

    document.title = timerRunning
        ? `${formatTimer(timerRemaining)} — Pippin`
        : "Pippin — Cozy Study Life";

    // Fills the circle as the session goes (used by the CSS --progress variable).
    if (timer) {
        const done = timerDuration
            ? (1 - timerRemaining / timerDuration) * 100
            : 0;
        timer.style.setProperty("--progress", `${done}%`);
    }

    updateTimerButtons();
}

/* Remember the timer so a refresh doesn't lose it */
function saveTimer() {
    try {
        localStorage.setItem(TIMER_KEY, JSON.stringify({
            duration: timerDuration,
            remaining: timerRemaining,
            deadline: timerDeadline,
            running: timerRunning,
            mode: timerMode
        }));
    } catch (error) {
        console.warn("Pippin could not save the timer:", error);
    }
}

function highlightMode() {
    const minutes = { "Focus": 25, "Short Break": 5, "Long Break": 15 }[timerMode];

    $$("[data-mode]").forEach(button => {
        button.classList.toggle(
            "active",
            Number(button.dataset.mode) === minutes
        );
    });
}

function updateTimerButtons() {
    const start = getElement("start-btn");
    const pause = getElement("pause-btn");
    const companionPlay = getElement("companion-play-toggle-btn");

    if (start) start.disabled = timerRunning;
    if (pause) pause.disabled = !timerRunning;

    if (companionPlay) {
        companionPlay.textContent = timerRunning ? "Pause" : "Start";
    }

    let status = "Ready when you are!";

    if (timerRunning) {
        status = timerMode.includes("Break")
            ? "Enjoy your break..."
            : "Focus time is running...";
    } else if (timerRemaining <= 0) {
        status = "Time's up!";
    } else if (timerRemaining < timerDuration) {
        status = "Paused.";
    }

    setText("status-text", status);
}

function setTimerMode(minutes) {
    const value = Number(minutes);
    if (!Number.isFinite(value) || value <= 0) return;

    timerMode = value === 25 ? "Focus" :
        value === 5 ? "Short Break" :
        value === 15 ? "Long Break" : "Custom";

    timerDuration = value * 60;
    timerRemaining = timerDuration;

    stopTimerInterval();
    timerRunning = false;
    timerDeadline = null;

    renderTimer();
    highlightMode();
    saveTimer();
}

function stopTimerInterval() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
}

function startTimer() {
    if (timerRunning) return;

    if (timerRemaining <= 0) timerRemaining = timerDuration;

    timerRunning = true;
    timerDeadline = Date.now() + timerRemaining * 1000;

    runTimerInterval();
    saveTimer();
    renderTimer();
    if (timerMode === "Long Break") {
        setBunnyPose("sleeping", "Zzz... nap time.");
    } else if (timerMode === "Short Break") {
        setBunnyPose("idle", "Stretch break!");
    } else {
        setBunnyPose("studying", "You've got this!");
    }
}

function runTimerInterval() {
    stopTimerInterval();

    timerInterval = setInterval(() => {
        timerRemaining = Math.max(
            0,
            Math.ceil((timerDeadline - Date.now()) / 1000)
        );

        renderTimer();

        if (timerRemaining <= 0) {
            finishTimer();
        }
    }, 250);
}

function pauseTimer() {
    if (!timerRunning) return;

    timerRemaining = Math.max(
        0,
        Math.ceil((timerDeadline - Date.now()) / 1000)
    );

    // The time may already be up if the browser slowed this tab down.
    if (timerRemaining <= 0) {
        finishTimer();
        return;
    }

    timerRunning = false;
    timerDeadline = null;

    stopTimerInterval();
    saveTimer();
    renderTimer();
    setBunnyPose("idle", "Taking a little pause?");
}

function resetTimer() {
    stopTimerInterval();

    timerRunning = false;
    timerDeadline = null;
    timerRemaining = timerDuration;

    saveTimer();
    renderTimer();
    setBunnyPose("idle", "Ready for another round!");
}

function finishTimer() {
    if (!timerRunning) return;

    stopTimerInterval();

    timerRunning = false;
    timerDeadline = null;
    timerRemaining = 0;

    if (timerMode === "Focus" ||
        (timerMode === "Custom" && timerDuration >= 15 * 60)) {
        data.completedSessions++;
        data.focusMinutes += Math.round(timerDuration / 60);

        addXP(15, "Focus session completed!");
    }

    saveData();
    saveTimer();

    renderTimer();
    renderHome();
    renderGame();

    setBunnyPose("excited", "You did it! Time for a break!");
    showToast("Timer finished!");

    if ("Notification" in window && Notification.permission === "granted") {
        try {
            new Notification("Pippin", {
                body: "Your timer has finished. Great work!"
            });
        } catch (error) {
            // Some mobile browsers don't allow this kind of notification.
        }
    }
}

function restoreTimer() {
    let saved = null;

    try {
        saved = JSON.parse(localStorage.getItem(TIMER_KEY));
    } catch (error) {
        console.warn("Pippin could not restore the timer:", error);
    }

    if (!saved || !(saved.duration > 0)) return;

    timerDuration = saved.duration;
    timerRemaining = saved.remaining;
    timerDeadline = saved.deadline;
    timerRunning = saved.running;
    timerMode = saved.mode;

    highlightMode();

    if (timerRunning) {
        timerRemaining = Math.max(
            0,
            Math.ceil((timerDeadline - Date.now()) / 1000)
        );

        if (timerRemaining <= 0) {
            finishTimer(); // It ended while the page was closed.
            return;
        }

        runTimerInterval();
        setBunnyPose(
            timerMode === "Long Break" ? "sleeping"
                : timerMode === "Short Break" ? "idle" : "studying",
            "Welcome back!"
        );
    }

    renderTimer();
}

function openFocusModal() {
    openModal(getModal("focus-modal"));
    renderTimer();
}

getElement("start-btn")?.addEventListener("click", startTimer);
getElement("pause-btn")?.addEventListener("click", pauseTimer);
getElement("reset-btn")?.addEventListener("click", resetTimer);

document.addEventListener("click", event => {
    const modeButton = event.target.closest("[data-mode]");

    if (modeButton && (!timerRunning ||
        confirm("Stop the running timer and switch?"))) {
        setTimerMode(modeButton.dataset.mode);
    }

    if (event.target.closest("#save-time-btn")) {
        const hours = Number(getElement("input-hours")?.value || 0);
        const minutes = Number(getElement("input-minutes")?.value || 0);
        const seconds = Number(getElement("input-seconds")?.value || 0);

        const total = hours * 3600 + minutes * 60 + seconds;

        if (total <= 0 || total > 24 * 3600) {
            showToast("Choose a timer between 1 second and 24 hours.");
            return;
        }

        stopTimerInterval();
        timerRunning = false;
        timerDeadline = null;
        timerMode = "Custom";
        timerDuration = total;
        timerRemaining = total;

        highlightMode();
        saveTimer();
        renderTimer();
        showToast("Custom timer set!");
    }
});

/* ---------------------------------------------------------
   FLOATING COMPANION
--------------------------------------------------------- */

const companion = getElement("pippin-floating-companion");
const companionLauncher = getElement("companion-launcher");

function openCompanion() {
    if (!companion) return;

    companion.hidden = false;
    companion.classList.remove("hidden", "minimized");

    if (companionLauncher) companionLauncher.hidden = true;

    renderTimer();
}

function closeCompanion() {
    if (companion) {
        companion.hidden = true;
        companion.classList.remove("minimized");
    }

    if (companionLauncher) companionLauncher.hidden = false;
}

function minimizeCompanion() {
    if (!companion) return;
    companion.classList.toggle("minimized");
}

getElement("open-companion-btn")?.addEventListener(
    "click",
    openCompanion
);

getElement("companion-launcher")?.addEventListener(
    "click",
    openCompanion
);

getElement("companion-close-btn")?.addEventListener(
    "click",
    closeCompanion
);

getElement("companion-minimize-btn")?.addEventListener(
    "click",
    minimizeCompanion
);

getElement("companion-play-toggle-btn")?.addEventListener("click", () => {
    timerRunning ? pauseTimer() : startTimer();
});

getElement("companion-reset-btn")?.addEventListener(
    "click",
    resetTimer
);

/* Companion drag and lock */

let companionLocked = false;
let draggingCompanion = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

const lockButton = getElement("companion-lock-btn");
const dragHandle = getElement("companion-drag-handle");

lockButton?.addEventListener("click", () => {
    companionLocked = !companionLocked;
    lockButton.classList.toggle("active", companionLocked);
    lockButton.textContent = companionLocked ? "Unlock" : "Lock";
    showToast(companionLocked ? "Companion locked." : "Companion unlocked.");
});

dragHandle?.addEventListener("pointerdown", event => {
    if (!companion || companionLocked) return;
    if (event.target.closest("button")) return;

    draggingCompanion = true;

    const rect = companion.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;

    dragHandle.setPointerCapture(event.pointerId);
});

dragHandle?.addEventListener("pointermove", event => {
    if (!draggingCompanion || !companion) return;

    const maxX = window.innerWidth - companion.offsetWidth;
    const maxY = window.innerHeight - companion.offsetHeight;

    const x = Math.max(0, Math.min(
        event.clientX - dragOffsetX,
        maxX
    ));

    const y = Math.max(0, Math.min(
        event.clientY - dragOffsetY,
        maxY
    ));

    companion.style.left = `${x}px`;
    companion.style.top = `${y}px`;
    companion.style.right = "auto";
    companion.style.bottom = "auto";
});

dragHandle?.addEventListener("pointerup", () => {
    draggingCompanion = false;
});

dragHandle?.addEventListener("pointercancel", () => {
    draggingCompanion = false;
});

/* Companion resizing */

const resizeHandle = getElement("companion-resize-handle");

let resizingCompanion = false;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartWidth = 0;
let resizeStartHeight = 0;

resizeHandle?.addEventListener("pointerdown", event => {
    if (!companion) return;

    resizingCompanion = true;

    const rect = companion.getBoundingClientRect();

    resizeStartX = event.clientX;
    resizeStartY = event.clientY;
    resizeStartWidth = rect.width;
    resizeStartHeight = rect.height;

    resizeHandle.setPointerCapture(event.pointerId);
});

resizeHandle?.addEventListener("pointermove", event => {
    if (!resizingCompanion || !companion) return;

    const width = Math.max(
        220,
        Math.min(600, resizeStartWidth + event.clientX - resizeStartX)
    );

    const height = Math.max(
        180,
        Math.min(700, resizeStartHeight + event.clientY - resizeStartY)
    );

    companion.style.width = `${width}px`;
    companion.style.height = `${height}px`;
});

resizeHandle?.addEventListener("pointerup", () => {
    resizingCompanion = false;
});

resizeHandle?.addEventListener("pointercancel", () => {
    resizingCompanion = false;
});

/* ---------------------------------------------------------
   MODAL CLOSE BUTTONS
--------------------------------------------------------- */

document.addEventListener("click", event => {
    const closeButton = event.target.closest(
        "[data-close-modal], .modal-close, .close-modal"
    );

    if (closeButton) {
        const targetId = closeButton.dataset.closeModal;
        const modal = targetId
            ? getModal(targetId)
            : closeButton.closest(".modal");

        closeModal(modal);
    }

    if (event.target.classList.contains("modal")) {
        closeModal(event.target);
    }
});

getElement("item-cancel-btn")?.addEventListener("click", () => {
    closeModal(getModal("item-modal"));
});

getElement("calendar-cancel-btn")?.addEventListener("click", () => {
    closeModal(getModal("calendar-modal"));
});

getElement("course-cancel-btn")?.addEventListener("click", () => {
    closeModal(getModal("course-modal"));
});

getElement("lesson-cancel-btn")?.addEventListener("click", () => {
    closeModal(getModal("lesson-modal"));
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        $$(".modal.active, .modal.show").forEach(closeModal);
    }
});

/* ---------------------------------------------------------
   STUDY HUB BUTTONS AND DELEGATED ACTIONS
--------------------------------------------------------- */

getElement("add-course-btn")?.addEventListener(
    "click",
    () => openCourseEditor()
);

document.addEventListener("click", event => {
    const courseView = event.target.closest("[data-course-view]");
    const courseEdit = event.target.closest("[data-course-edit]");
    const courseDelete = event.target.closest("[data-course-delete]");

    const lessonOpen = event.target.closest("[data-lesson-open]");
    const lessonEdit = event.target.closest("[data-lesson-edit]");
    const lessonComplete = event.target.closest("[data-lesson-complete]");
    const lessonDelete = event.target.closest("[data-lesson-delete]");

    if (courseView) {
        activeCourseFilter = courseView.dataset.courseView;
        renderLessons(activeCourseFilter);

        const lessonSection = getElement("lessons-grid", "lessons-list");
        lessonSection?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    if (courseEdit) openCourseEditor(courseEdit.dataset.courseEdit);

    if (
        courseDelete &&
        confirm("Delete this subject and all its lessons?")
    ) {
        deleteCourse(courseDelete.dataset.courseDelete);
    }

    if (lessonOpen) openLesson(lessonOpen.dataset.lessonOpen);
    if (lessonEdit) openLessonEditor(lessonEdit.dataset.lessonEdit);

    if (lessonComplete) {
        completeLesson(lessonComplete.dataset.lessonComplete);
    }

    if (
        lessonDelete &&
        confirm("Delete this lesson?")
    ) {
        deleteLesson(lessonDelete.dataset.lessonDelete);
    }

    if (event.target.closest("#add-lesson-btn")) {
        if (!data.courses.length) {
            showToast("Create a subject before adding a lesson.");
        } else {
            openLessonEditor();
        }
    }

    if (event.target.closest("#quiz-tool-btn")) startQuiz();
    if (event.target.closest("#flashcards-tool-btn")) startFlashcards();

    if (event.target.closest("#journal-tool-btn")) {
        openModal(getModal("journal-modal"));
        renderJournal();
    }
});

document.addEventListener("submit", event => {
    if (event.target.id === "course-form") saveCourse(event);
    if (event.target.id === "lesson-form") saveLesson(event);
    if (event.target.id === "quiz-answer-form") submitQuizAnswer(event);
});

getElement("save-journal")?.addEventListener(
    "click",
    saveJournalEntry
);

/* ---------------------------------------------------------
   QUIZ AND FLASHCARD BUTTONS
--------------------------------------------------------- */

document.addEventListener("click", event => {
    if (event.target.closest("#quiz-next-btn")) {
        quizIndex++;
        renderQuizQuestion();
    }

    if (event.target.closest("#quiz-restart-btn")) {
        quizIndex = 0;
        quizScore = 0;
        quizAnswers = [];
        renderQuizQuestion();
    }

    if (
        event.target.closest("#quiz-close-btn") ||
        event.target.closest("#quiz-close-empty")
    ) {
        closeModal(getModal("quiz-modal"));
    }

    if (event.target.closest("#flashcard-reveal-btn")) {
        flashcardRevealed = !flashcardRevealed;
        renderFlashcard();
    }

    if (event.target.closest("#flashcard-next-btn")) {
        flashcardIndex = (flashcardIndex + 1) % flashcards.length;
        flashcardRevealed = false;
        renderFlashcard();
    }

    if (event.target.closest("#flashcard-prev-btn")) {
        flashcardIndex =
            (flashcardIndex - 1 + flashcards.length) % flashcards.length;

        flashcardRevealed = false;
        renderFlashcard();
    }
});

/* ---------------------------------------------------------
   INVENTORY BUTTONS AND TABS
--------------------------------------------------------- */

document.addEventListener("click", event => {
    const buy = event.target.closest("[data-item-buy]");
    const equip = event.target.closest("[data-item-equip]");
    const tab = event.target.closest("[data-inventory-tab]");

    if (buy) buyItem(buy.dataset.itemBuy);
    if (equip) toggleEquipItem(equip.dataset.itemEquip);

    if (tab) {
        const value = tab.dataset.inventoryTab;

        inventoryFilter = value === "accessories"
            ? "accessory"
            : value === "decorations"
                ? "decoration"
                : "all";

        $$("[data-inventory-tab]").forEach(button => {
            button.classList.toggle("active", button === tab);
        });

        renderInventory();
    }
});

/* ---------------------------------------------------------
   NOTIFICATION PERMISSION
--------------------------------------------------------- */

function requestNotificationPermission() {
    if (!("Notification" in window)) return;

    if (Notification.permission === "default") {
        Notification.requestPermission().catch(() => {});
    }
}

/* ---------------------------------------------------------
   QUICK ACTIONS
--------------------------------------------------------- */

document.addEventListener("click", event => {
    if (event.target.closest('[data-create="lesson"]')) {
        if (!data.courses.length) {
            showToast("Create a subject first!");
        } else {
            openLessonEditor();
        }
    }

    if (event.target.closest("#room-bunny-btn")) {
        setBunnyPose("happy", "Hehe, that tickles!");
    }

    if (event.target.closest("#request-notification-btn")) {
        requestNotificationPermission();
    }

    if (event.target.closest("#return-home-btn")) {
        showView("home");
    }
});

/* ---------------------------------------------------------
   KEYBOARD SHORTCUTS
--------------------------------------------------------- */

document.addEventListener("keydown", event => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName
    );

    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key.toLowerCase() === "n") {
        openNoteEditor();
    }

    if (event.key.toLowerCase() === "f") {
        openFocusModal();
    }
});

/* ---------------------------------------------------------
   DAILY RESET / DATA NORMALIZATION
--------------------------------------------------------- */

if (data.focusDate !== todayKey()) {
    data.focusDate = todayKey();
    saveData();
}

/* ---------------------------------------------------------
   INITIALIZATION
--------------------------------------------------------- */

function initializePippin() {
    renderXP();
    renderHome();
    renderNotes();
    renderCalendar();
    renderStudyHub();
    renderGame();
    renderTimer();

    checkAchievements();

    // Make the home view the initial visible screen.
    showView("home");
    setBunnyPose("waving", "Welcome back!");
    updateRoomMood();
    setInterval(updateRoomMood, 60000);
    restoreTimer();

    console.log("🐰 Pippin is ready!");
}

initializePippin();