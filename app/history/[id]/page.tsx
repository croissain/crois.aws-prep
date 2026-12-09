"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AppLink, useApp } from "@/components/AppState";
import { Results } from "@/components/Results";
import { builtInQuestions, exams, href } from "@/lib/catalog";
import { loadHistory } from "@/lib/storage";
import { ExamResult } from "@/lib/types";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const { questions } = useApp();
  // undefined while reading storage, null when this device has no such result.
  const [result, setResult] = useState<ExamResult | null>();
  useEffect(() => setResult(loadHistory().find(item => item.id === id) ?? null), [id]);
  if (result === undefined) return null;
  if (!result) return <section className="mx-auto max-w-4xl px-5 pb-24 pt-16 text-center lg:px-8"><h1 className="text-2xl font-medium">Result not found</h1><p className="mt-3 text-sm text-black/50 dark:text-white/50">Only your three most recent mock exams are kept on this device.</p><AppLink href={href.history} className="mt-8 inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-3 text-sm dark:border-white/15"><ArrowLeft size={15}/>Back to history</AppLink></section>;
  const byId = new Map([...builtInQuestions, ...questions].map(question => [question.id, question]));
  // Results saved before questionIds existed only know the questions that were answered.
  const resultQuestions = (result.questionIds ?? Object.keys(result.answers)).flatMap(questionId => byId.get(questionId) ?? []);
  return <Results result={result} questions={resultQuestions} exam={exams.find(item => item.id === result.examId) ?? exams[0]}/>;
}
