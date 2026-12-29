/* Subjects, lessons and the knowledge journal. */
import { $, esc, viewHead, formatDate, formDialog, toast, emit, playSound } from "./ui.js";
import { data, prefs, save, claim, makeId, todayKey, checkAchievements } from "./storage.js";
import { react } from "./bunny.js";
import { parseLesson } from "./questions.js";

let root, filter = "all";
const HINT = "Q: Your question?\nA: The answer\nC: wrong choice | wrong choice | wrong choice\nE: Why it is the answer\n\n(C and E are optional. Use A: True or A: False for true/false.)";

function paint() {
  $("#courses", root).innerHTML = data.courses.length ? data.courses.map(c => {
    const lessons = data.lessons.filter(l => l.courseId === c.id);
    const done = lessons.filter(l => data.completedLessons.includes(l.id)).length;
    return `<article class="card"><h3>${esc(c.name)}</h3><p>${esc(c.description || "Your study subject")}</p>
      <small>${lessons.length} lessons · ${done} completed</small>
      <div class="actions"><button type="button" data-show="${c.id}">${filter === c.id ? "Show all" : "View lessons"}</button><button type="button" data-course="${c.id}">Edit</button><button type="button" data-drop-course="${c.id}">Delete</button></div></article>`;
  }).join("") : '<p class="center">Add a subject to start organizing your lessons.</p>';

  const lessons = data.lessons.filter(l => filter === "all" || l.courseId === filter);
  $("#lessons", root).innerHTML = lessons.length ? lessons.map(l => `
    <article class="card"><h3>${esc(l.title)}</h3>
      <small>${esc(data.courses.find(c => c.id === l.courseId)?.name || "No subject")} · ${parseLesson(l).length} questions</small>
      <div class="actions"><button type="button" data-quiz="${l.id}">Quiz me</button><button type="button" data-lesson="${l.id}">Edit</button>
      <button type="button" data-done="${l.id}">${data.completedLessons.includes(l.id) ? "Completed ✓" : "Mark complete"}</button><button type="button" data-drop-lesson="${l.id}">Delete</button></div></article>`).join("")
    : '<p class="center">No lessons here yet.</p>';

  $("#journal", root).innerHTML = [...data.journal].reverse().map(j => `<article class="card"><small>${formatDate(j.date)}</small><p class="pre">${esc(j.text)}</p></article>`).join("");
}

function editCourse(id) {
  const course = data.courses.find(c => c.id === id);
  formDialog("Subject", [
    { name: "name", label: "Name", value: course?.name, required: true },
    { name: "description", label: "Description", type: "textarea", value: course?.description }
  ], values => {
    if (!values.name) return false;
    if (course) Object.assign(course, values);
    else data.courses.push({ id: makeId(), createdAt: Date.now(), ...values });
    save(); checkAchievements(); paint();
  });
}

function editLesson(id) {
  if (!data.courses.length) return toast("Create a subject first!");
  const lesson = data.lessons.find(l => l.id === id);
  formDialog("Lesson", [
    { name: "courseId", label: "Subject", type: "select", options: data.courses.map(c => [c.id, c.name]), value: lesson?.courseId || data.courses[0].id },
    { name: "title", label: "Title", value: lesson?.title, required: true },
    { name: "content", label: "Content", type: "textarea", value: lesson?.content, placeholder: HINT }
  ], values => {
    if (!values.title) return false;
    if (lesson) Object.assign(lesson, values);
    else data.lessons.push({ id: makeId(), ...values });
    save(); paint();
  });
}

export const courses = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Courses")}
      <div class="bar between"><h3>Subjects</h3><button type="button" class="primary" data-new-course>+ Subject</button></div><div id="courses"></div>
      <div class="bar between divider"><h3>Lessons</h3><button type="button" data-new-lesson>+ Lesson</button></div><div id="lessons"></div>
      <div class="divider"><h3>Knowledge Journal</h3>
        <textarea rows="3" placeholder="What did you learn today?" aria-label="Journal entry"></textarea>
        <div class="row"><button type="button" data-reflect>Save reflection</button></div><div id="journal"></div></div>`;
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const d = button.dataset;
      if ("newCourse" in d) editCourse();
      if ("newLesson" in d) editLesson();
      if (d.course) editCourse(d.course);
      if (d.lesson) editLesson(d.lesson);
      if (d.show) { filter = filter === d.show ? "all" : d.show; paint(); }
      if (d.quiz) {
        const lesson = data.lessons.find(l => l.id === d.quiz);
        if (!parseLesson(lesson).length) return toast("Add Q: and A: lines to this lesson first.");
        emit("quiz", `lesson:${d.quiz}`);
      }
      if (d.done && !data.completedLessons.includes(d.done)) {
        data.completedLessons.push(d.done);
        claim(`lesson:${d.done}`, 10, "Lesson completed!");
        checkAchievements(); paint();
        react("happy", "Checked off!"); playSound("chirp", prefs.sound);
      }
      if (d.dropCourse && confirm("Delete this subject and all its lessons?")) {
        const gone = data.lessons.filter(l => l.courseId === d.dropCourse).map(l => l.id);
        data.courses = data.courses.filter(c => c.id !== d.dropCourse);
        data.lessons = data.lessons.filter(l => !gone.includes(l.id));
        data.completedLessons = data.completedLessons.filter(id => !gone.includes(id));
        filter = "all"; save(); paint();
      }
      if (d.dropLesson && confirm("Delete this lesson?")) {
        data.lessons = data.lessons.filter(l => l.id !== d.dropLesson);
        data.completedLessons = data.completedLessons.filter(id => id !== d.dropLesson);
        save(); paint();
      }
      if ("reflect" in d) {
        const box = $("textarea", el), text = box.value.trim();
        if (text.length < 15) return toast("Write a little more about what you learned.");
        data.journal.push({ id: makeId(), date: todayKey(), text, createdAt: Date.now() });
        claim(`journal:${todayKey()}`, 10, "Reflection saved!");
        box.value = "";
        checkAchievements(); paint();
      }
    });
  },
  show: () => paint()
};
