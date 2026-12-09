import { Question } from "./types";

const letters = (ids: string[]) => ids.map(id => id.toUpperCase()).join(", ");

/** Plain-text copy of a question for pasting into a search engine or chat assistant. */
export function questionText(q: Question, heading: string, answers?: { chosen: string[] }) {
  return [
    heading, "", q.prompt, "",
    ...q.choices.map(choice => `${choice.id.toUpperCase()}. ${choice.text}`),
    ...(answers ? ["", `Answer key: ${letters(q.correctChoiceIds)}`, `My answer: ${answers.chosen.length ? letters(answers.chosen) : "(none)"}`] : [])
  ].join("\n");
}
