import examsData from "@/data/exams.json";
import questionsData from "@/data/questions.json";
import presetsData from "@/data/presets.json";
import reviewsData from "@/data/reviews.json";
import { Exam, Preset, Question, QuestionReview } from "./types";

export const exams = examsData as Exam[];
export const presets = presetsData as Preset[];
const reviews = reviewsData as Record<string, QuestionReview>;
export const builtInQuestions = [...(questionsData as Question[]), ...presets.flatMap(preset => preset.questions)]
  .map(question => reviews[question.id] ? { ...question, review: reviews[question.id] } : question);

/** URL segment for an exam, e.g. "saa-c03". */
export const examSlug = (exam: Exam) => exam.code.toLowerCase();
export const findExamBySlug = (slug: string | undefined) => exams.find(exam => examSlug(exam) === slug);

export const href = {
  home: "/",
  history: "/history",
  import: "/import",
  result: (id: string) => `/history/${id}`,
  practice: (exam: Exam) => `/${examSlug(exam)}/practice`,
  saved: (exam: Exam) => `/${examSlug(exam)}/saved`,
  setup: (exam: Exam) => `/${examSlug(exam)}/exam`,
  run: (exam: Exam) => `/${examSlug(exam)}/exam/run`
};
