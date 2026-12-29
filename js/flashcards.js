/* Flashcards: a setup screen, then Multiple Choice or Identification. */
import { $, esc, viewHead, emit, playSound } from "./ui.js";
import { prefs, claim } from "./storage.js";
import { react, redraw } from "./bunny.js";
import { collections, flashcardsFor, choicesFor, isTrueFalse, normalize, shuffle } from "./questions.js";

let root, session = null;
const setup = { collection: "all", mode: "choice" };
const body = () => $(".body", root);

function renderSetup() {
  session = null;
  const list = collections(flashcardsFor);
  if (!list.length) {
    body().innerHTML = `<p class="center">No cards yet. Add a lesson first.</p><div class="row"><button type="button" data-go="study">Go to Courses</button></div>`;
    return;
  }
  if (!list.some(c => c.id === setup.collection)) setup.collection = list[0].id;
  body().innerHTML = `<form data-setup>
    <label>Lesson / Collection<select name="collection">${list.map(c =>
      `<option value="${esc(c.id)}" ${c.id === setup.collection ? "selected" : ""}>${esc(c.label)} (${c.cards.length})</option>`).join("")}</select></label>
    <fieldset><legend>Study mode</legend>
      ${[["choice", "Multiple Choice", "Pick 1 of the choices"], ["type", "Identification", "Type the answer"]].map(([id, name, about]) =>
        `<label class="option"><input type="radio" name="mode" value="${id}" ${setup.mode === id ? "checked" : ""}><span><b>${name}</b><br>${about}</span></label>`).join("")}
    </fieldset>
    <div class="row"><button type="submit" class="primary">Start studying</button></div></form>`;
}

function begin() {
  const found = collections(flashcardsFor).find(c => c.id === setup.collection);
  if (!found) return renderSetup();
  session = { cards: shuffle(found.cards), index: 0, right: 0, result: null };
  renderCard();
}

function renderCard() {
  const card = session.cards[session.index];
  session.result = null;
  session.choices = setup.mode === "choice" ? choicesFor(card) : null;
  const answerArea = setup.mode === "choice"
    ? `<div class="choices">${session.choices.map((c, i) => `<button type="button" data-choice="${i}">${esc(c)}</button>`).join("")}</div>`
    : `<form data-check class="answer"><input name="answer" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="${isTrueFalse(card) ? "Type True or False" : "Type your answer..."}"><button type="submit" class="primary">Check Answer</button></form>`;
  body().innerHTML = `
    <p class="caption center">Card ${session.index + 1} of ${session.cards.length}</p>
    <div class="flashcard">${esc(card.question)}</div>
    ${answerArea}
    <p class="feedback" role="status" hidden></p>
    <div class="card-foot"><button type="button" data-setup-again class="quiet-button">Change setup</button>
      <button type="button" data-reveal class="quiet-button">Reveal answer</button></div>
    <div class="row" data-after hidden><button type="button" data-next class="primary">${session.index + 1 < session.cards.length ? "Next card →" : "See summary"}</button></div>`;
  $("input[name=answer]", root)?.focus();
}

function settle(given, revealed = false) {
  if (session.result !== null) return;
  const card = session.cards[session.index];
  const right = !revealed && normalize(given) === normalize(card.answer);
  session.result = right;
  if (right) session.right++;
  const feedback = $(".feedback", root);
  feedback.hidden = false;
  feedback.className = `feedback ${right ? "right" : "wrong"}`;
  feedback.textContent = right ? "✓ Correct!" : `${revealed ? "Answer" : "✗ Not quite. Answer"}: ${card.answer}`;
  root.querySelectorAll("[data-choice]").forEach(button => {
    button.disabled = true;
    const text = session.choices[button.dataset.choice];
    if (normalize(text) === normalize(card.answer)) button.classList.add("right");
    else if (text === given) button.classList.add("wrong");
  });
  root.querySelectorAll("[data-check] input, [data-check] button").forEach(el => { el.disabled = true; });
  $("[data-reveal]", root).disabled = true;
  $("[data-after]", root).hidden = false;
  $("[data-next]", root).focus();
  if (right) react("happy", "You got it!");
}

function renderSummary() {
  const { right, cards } = session;
  body().innerHTML = `<div class="center">
    <canvas class="mascot" data-bunny="excited" aria-label="Pippin is excited"></canvas>
    <h3>All cards done!</h3>
    <p>You got ${right} of ${cards.length}.</p>
    <div class="row"><button type="button" data-again class="primary">Study again</button><button type="button" data-setup-again>Change setup</button><button type="button" data-home>← Back to Room</button></div></div>`;
  redraw();
  if (right) claim(`cards:${setup.collection}:${new Date().toDateString()}`, 10, "Flashcards finished!");
  react("excited", "Card champion!");
  playSound("chime", prefs.sound);
}

export const flashcards = {
  mount(el) {
    root = el;
    el.innerHTML = `${viewHead("Flashcards")}<div class="body"></div>`;
    el.addEventListener("submit", event => {
      event.preventDefault();
      if (event.target.matches("[data-setup]")) {
        setup.collection = event.target.elements.collection.value;
        setup.mode = event.target.elements.mode.value;
        begin();
      } else {
        const value = event.target.elements.answer.value;
        if (value.trim()) settle(value);
      }
    });
    el.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if ("choice" in button.dataset) settle(session.choices[button.dataset.choice]);
      else if ("reveal" in button.dataset) settle("", true);
      else if ("setupAgain" in button.dataset) renderSetup();
      else if ("again" in button.dataset) begin();
      else if ("next" in button.dataset) {
        if (++session.index < session.cards.length) renderCard();
        else renderSummary();
        emit("scrolltop");
      }
    });
  },
  show() { if (!session || session.index >= session.cards.length) renderSetup(); }
};
