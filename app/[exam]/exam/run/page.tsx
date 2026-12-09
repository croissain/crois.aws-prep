"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { useApp } from "@/components/AppState";
import { ExamRunner } from "@/components/ExamRunner";
import { href } from "@/lib/catalog";
import { gradeExam } from "@/lib/mockExam";
import { saveResult } from "@/lib/storage";

export default function ExamRunPage() {
  const { exam, session, navigate } = useApp();
  const router = useRouter();
  const active = session?.examId === exam.id ? session : null;
  // A reload or a direct visit has no drawn exam in memory: start from setup.
  useEffect(() => { if (!active) router.replace(href.setup(exam)); }, [active, exam, router]);
  const finish = useCallback((answers: Record<string, string[]>, elapsedSeconds: number, flagged: string[]) => {
    if (!active) return;
    const result = gradeExam(exam, active.questions, answers, elapsedSeconds, flagged);
    saveResult(result);
    navigate(href.result(result.id));
  }, [active, exam, navigate]);
  if (!active) return null;
  return <ExamRunner exam={exam} questions={active.questions} reveal={active.reveal} onFinish={finish}/>;
}
