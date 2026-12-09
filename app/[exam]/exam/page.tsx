"use client";
import { useState } from "react";
import { useApp } from "@/components/AppState";
import { ExamSetup } from "@/components/ExamSetup";
import { href, presets } from "@/lib/catalog";
import { generateMockExam } from "@/lib/mockExam";
import { loadSeen, recordSeen } from "@/lib/seenQuestions";

export default function ExamSetupPage() {
  const { exam, questions, setSession, navigate } = useApp();
  const [presetId, setPresetId] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const examPresets = presets.filter(preset => preset.examId === exam.id);
  const preset = examPresets.find(item => item.id === presetId);
  const start = () => {
    const next = preset ? preset.questions : generateMockExam(exam, questions.filter(question => question.examId === exam.id), loadSeen(exam.id));
    recordSeen(exam.id, next.map(question => question.id));
    setSession({ examId: exam.id, questions: next, reveal });
    navigate(href.run(exam));
  };
  return <ExamSetup exam={exam} presets={examPresets} presetId={preset?.id ?? null} setPresetId={setPresetId} reveal={reveal} setReveal={setReveal} start={start}/>;
}
