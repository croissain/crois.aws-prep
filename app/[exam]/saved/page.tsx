"use client";
import { useApp } from "@/components/AppState";
import { Practice } from "@/components/Practice";

export default function SavedPage() {
  const { exam, questions } = useApp();
  return <Practice questions={questions.filter(question => question.examId === exam.id)} exam={exam} savedOnly/>;
}
