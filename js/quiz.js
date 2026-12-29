/* Quiz: multiple choice, true/false and identification. Answers are shown only at the end. */
import { $, esc, viewHead, emit, playSound } from "./ui.js";
import { prefs, claimEach } from "./storage.js";
import { react, redraw } from "./bunny.js";
import { collections, parseLesson, choicesFor, isTrueFalse, normalize, shuffle } from "./questions.js";

let root, quiz = null, chosen = "all";
const body = () => $(".body", root);
const LABELS = { choice: "Multiple choice", bool: "True or False", type: "Identification" };

function renderSetup() {
  quiz = null;
  const list = collections(parseLesson);
  if (!list.length) {
    body().innerHTML = `<p class="center">No questions yet. In a lesson, write <b>Q:</b> and <b>A:</b> lines.</p><div class="row"><button type="button" data-go="study">Go to Courses</button></div>`;
    return;
  }
  if (!list.some(c => c.id === chosen)) chosen = list[0].id;
  body().innerHTML = `<form data-setup>
    <label>Lesson / Collection<select name="collection">${list.map(c =>
      `<option value="${esc(c.id)}" ${c.id === chosen ? "selected" : ""}>${esc(c.label)} (${c.cards.length})</option>`).join("")}</select></label>
    <p class="caption">Answers and explanations appear after the last question.</p>
    <div class="row"><button type="submit" class="primary">Start quiz</button></div></form>`;
}

/* True/False and written choices keep their type; the rest alternate */
function build(cards) {
  let open = 0;
  return shuffle(cards).map(card => {
    const type = isTrueFalse(card) ? "bool" : card.choices.length || open++ % 2 ? "choice" : "type";
    return { ...card, type, options: type === "type" ? [] : choicesFor(card), given: null };
  });
}

export function startQuiz(id = chosen) {
  const found = collections(parseLesson).find(c => c.id === id);
  if (!found) return renderSetup();
  chosen = id;
  quiz = { items: build(found.cards), index: 0, done: false };
  renderQuestion();
}

function renderQuestion() {
  const item = quiz.items[quiz.index];
  const answer = item.type === "type"
    ? `<form data-answer class="answer"><input name="answer" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="Type your answer..."><button type="submit" class="primary">Submit →</button></form>`
    : `<div class="choices ${item.type}">${item.options.map((o, i) => `<button type="button" data-option="${i}">${esc(o)}</button>`).join("")}</div>`;
  body().innerHTML = `
    <p class="caption center">Question ${quiz.index + 1} of ${quiz.items.length} · ${LABELS[item.type]}</p>
    <div class="track"><div style="width:${quiz.index / quiz.items.length * 100}%"></div></div>
    <div class="flashcard">${esc(item.question)}</div>
    ${answer}
    <div class="card-foot"><button type="button" data-quit class="quiet-button">Quit quiz</button></div>`;
  $("input[name=answer]", root)?.focus();
}

function record(given) {
  quiz.items[quiz.index].given = given;
  if (++quiz.index < quiz.items.length) renderQuestion();
  else finish();
  emit("scrolltop");
}

function finish() {
  quiz.done = true;
  const items = quiz.items.map(item => ({ ...item, right: normalize(item.given) === normalize(item.answer) }));
  const score = items.filter(i => i.right).length;
  const percent = Math.round(score / items.length * 100);
  const stars = percent >= 80 ? 3 : percent >= 50 ? 2 : score ? 1 : 0;
  const high = percent >= 80;
  const xp = claimEach(items.filter(i => i.right).map(i => `quiz:${i.lessonId}:${i.question}`), 3, "Quiz answers!");

  body().innerHTML = `<div class="result center">
      <canvas class="mascot" data-bunny="${high ? "excited" : "happy"}" aria-label="Pippin"></canvas>
      <h3>${high ? "Amazing work!" : "Good try! Every miss teaches something."}</h3>
      <p class="score">${score} / ${items.length} · ${percent}%</p>
      <p class="stars" aria-label="${stars} of 3 stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</p>
      <p class="caption">${xp ? `+${xp} XP earned` : "XP is given the first time you get a question right."}</p>
    </div>
    <ol class="review">${items.map(i => `<li class="${i.right ? "right" : "wrong"}">
      <p><b>${i.right ? "✓ Right" : "✗ Wrong"}</b> · ${esc(i.question)}</p>
      <p>Your answer: <b>${esc(i.given)}</b></p>
      <p>Correct answer: <b>${esc(i.answer)}</b></p>
      <p class="why">${i.explanation ? esc(i.explanation)
        : `The answer here is “${esc(i.answer)}”. Add an “E:” line under this question in its lesson to save your own explanation.`}</p></li>`).join("")}</ol>
    <div class="row"><button type="button" data-retry class="primary">Retry Quiz</button><button type="button" data-quit>Another quiz</button><button type="button" data-home>← Back to Room</button></div>`;
  redraw();
  react(high ? "excited" : "happy", high ? "Superstar!" : "We'll get it next time!");
  playSound(high ? "chime" : "chirp", prefs.sound);
}

export const quizView = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Quiz")}<div class="body"></div>`;
    el.addEventListener("submit", event => {
      event.preventDefault();
      if (event.target.matches("[data-setup]")) return startQuiz(event.target.elements.collection.value);
      const value = event.target.elements.answer.value;
      if (value.trim()) record(value.trim());
    });
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if ("option" in button.dataset) record(quiz.items[quiz.index].options[button.dataset.option]);
      else if ("retry" in button.dataset) { startQuiz(); emit("scrolltop"); }
      else if ("quit" in button.dataset) renderSetup();
    });
  },
  show() { if (!quiz || quiz.done) renderSetup(); }
};
