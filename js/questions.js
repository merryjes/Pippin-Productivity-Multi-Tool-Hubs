/* Turns lesson text into cards. Format: Q: / A: / optional C: wrong | wrong / optional E: explanation */
import { data } from "./storage.js";
import { STARTER_LESSONS } from "./data.js";

export function parseLesson(lesson) {
  const cards = [];
  let card = null, field = null;
  (lesson.content || "").split("\n").forEach(line => {
    const match = line.match(/^\s*(question|answer|choices|explanation|q|a|c|e)\s*:\s*(.*)$/i);
    if (match) {
      field = match[1][0].toLowerCase();
      if (field === "q") cards.push(card = { lessonId: lesson.id, q: "", a: "", c: "", e: "" });
      if (card) card[field] = match[2].trim();
    } else if (!line.trim()) field = null;
    else if (card && field) card[field] += " " + line.trim();
  });
  return cards.filter(c => c.q && c.a).map(c => ({
    lessonId: c.lessonId, question: c.q, answer: c.a, explanation: c.e,
    choices: c.c.split("|").map(x => x.trim()).filter(Boolean)
  }));
}

export const normalize = value => String(value).trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
export const isTrueFalse = card => ["true", "false"].includes(normalize(card.answer));
export const shuffle = list => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
};

const unique = answers => [...new Map(answers.map(a => [normalize(a), a])).values()];
const answersOf = lessons => unique(lessons.flatMap(parseLesson).filter(c => !isTrueFalse(c)).map(c => c.answer));

/* Four choices where possible: the lesson's own C: line, else other answers */
export function choicesFor(card) {
  if (isTrueFalse(card)) return ["True", "False"];
  let wrong = card.choices;
  if (!wrong.length) {
    const others = pool => shuffle(pool.filter(a => normalize(a) !== normalize(card.answer)));
    wrong = unique([...others(answersOf(data.lessons)), ...others(answersOf(STARTER_LESSONS))]);
  }
  return shuffle([card.answer, ...wrong.slice(0, 3)]);
}

/* A lesson with no Q:/A: lines still works as a "which lesson is this?" card */
export function flashcardsFor(lesson) {
  const cards = parseLesson(lesson);
  if (cards.length || !lesson.content?.trim()) return cards;
  return [{ lessonId: lesson.id, question: `Which lesson says: “${lesson.content.trim().slice(0, 140)}”?`, answer: lesson.title, explanation: "", choices: [] }];
}

export function collections(toCards) {
  const entry = (id, label, lessons) => ({ id, label, cards: lessons.flatMap(toCards) });
  return [
    entry("all", "All lessons", data.lessons),
    ...data.courses.map(c => entry(`course:${c.id}`, `Subject: ${c.name}`, data.lessons.filter(l => l.courseId === c.id))),
    ...data.lessons.map(l => entry(`lesson:${l.id}`, `Lesson: ${l.title}`, [l]))
  ].filter(item => item.cards.length);
}
