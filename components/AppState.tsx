"use client";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ComponentProps, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { builtInQuestions, exams, findExamBySlug } from "@/lib/catalog";
import { loadQuestionBank } from "@/lib/questionBank";
import { Exam, Question } from "@/lib/types";

/** A mock exam that has been drawn and is being taken. Lives in memory only: a reload returns to setup. */
export type ExamSession = { examId: string; questions: Question[]; reveal: boolean };

type AppState = {
  /** The exam in the URL, or on routes without one, the exam chosen last. */
  exam: Exam;
  /** Active question bank for every exam: built-in, or an imported bank. */
  questions: Question[];
  activateBank: (bank: Question[] | null) => void;
  session: ExamSession | null;
  setSession: (session: ExamSession | null) => void;
  /** Plays the page transition, then changes route. */
  navigate: (href: string) => void;
  transitionKey: number;
};

const Context = createContext<AppState | null>(null);
const LAST_EXAM_KEY = "crois.aws-prep:exam";

export function useApp() {
  const state = useContext(Context);
  if (!state) throw new Error("useApp must be used inside AppStateProvider");
  return state;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const routeExam = findExamBySlug(useParams<{ exam?: string }>().exam);
  const [lastExamId, setLastExamId] = useState(exams[0].id);
  const [questions, setQuestions] = useState<Question[]>(builtInQuestions);
  const [session, setSession] = useState<ExamSession | null>(null);
  const [transitionKey, setTransitionKey] = useState(0);
  const navigationTimer = useRef<number | null>(null);
  const transitionTimer = useRef<number | null>(null);
  const transitionCounter = useRef(0);

  useEffect(() => { loadQuestionBank().then(bank => { if (bank) setQuestions(bank); }).catch(() => { /* No IndexedDB: built-in questions stay active. */ }); }, []);
  useEffect(() => { const saved = localStorage.getItem(LAST_EXAM_KEY); if (saved && exams.some(exam => exam.id === saved)) setLastExamId(saved); }, []);
  useEffect(() => { if (routeExam) { setLastExamId(routeExam.id); localStorage.setItem(LAST_EXAM_KEY, routeExam.id); } }, [routeExam]);
  useEffect(() => () => {
    if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current);
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);

  const navigate = useCallback((next: string) => {
    if (next === pathname) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current);
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTransitionKey(reducedMotion ? 0 : ++transitionCounter.current);
    navigationTimer.current = window.setTimeout(() => router.push(next), reducedMotion ? 0 : 540);
    transitionTimer.current = window.setTimeout(() => setTransitionKey(0), reducedMotion ? 0 : 1150);
  }, [pathname, router]);

  const exam = routeExam ?? exams.find(item => item.id === lastExamId) ?? exams[0];
  const activateBank = useCallback((bank: Question[] | null) => setQuestions(bank ?? builtInQuestions), []);
  return <Context.Provider value={{ exam, questions, activateBank, session, setSession, navigate, transitionKey }}>{children}</Context.Provider>;
}

/** A real link (open in new tab works) whose plain clicks go through the page transition. */
export function AppLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = useApp();
  return <Link href={href} {...props} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); navigate(href);
  }}/>;
}
