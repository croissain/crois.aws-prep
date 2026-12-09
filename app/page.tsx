"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import examsData from "@/data/exams.json";
import questionsData from "@/data/questions.json";
import presetsData from "@/data/presets.json";
import reviewsData from "@/data/reviews.json";
import { AppShell, View } from "@/components/AppShell";
import { Home } from "@/components/Home";
import { Practice } from "@/components/Practice";
import { ExamSetup } from "@/components/ExamSetup";
import { ExamRunner } from "@/components/ExamRunner";
import { Results } from "@/components/Results";
import { HistoryView } from "@/components/HistoryView";
import { ImportQuestions } from "@/components/ImportQuestions";
import { Exam, ExamResult, Preset, Question, QuestionReview } from "@/lib/types";
import { loadHistory, saveResult } from "@/lib/storage";
import { generateMockExam } from "@/lib/mockExam";
import { loadSeen, recordSeen } from "@/lib/seenQuestions";

const presets = presetsData as Preset[];
const reviews = reviewsData as Record<string, QuestionReview>;
const builtInQuestions = [...(questionsData as Question[]), ...presets.flatMap(preset => preset.questions)]
  .map(question => reviews[question.id] ? { ...question, review: reviews[question.id] } : question);
const exams = examsData as Exam[];

export default function Page() {
  const [view,setView]=useState<View>("home"); const [selectedExamId,setSelectedExamId]=useState(exams[0].id); const [reveal,setReveal]=useState(false); const [presetId,setPresetId]=useState<string|null>(null); const [questions,setQuestions]=useState<Question[]>(builtInQuestions); const [examQuestions,setExamQuestions]=useState<Question[]>([]); const [result,setResult]=useState<ExamResult|null>(null); const [history,setHistory]=useState<ExamResult[]>([]); const [resultFrom,setResultFrom]=useState<"exam"|"history">("exam");
  const [transitionKey, setTransitionKey] = useState(0);
  const navigationTimer = useRef<number | null>(null);
  const transitionTimer = useRef<number | null>(null);
  const transitionCounter = useRef(0);
  const exam = exams.find(item => item.id === selectedExamId) || exams[0];
  const activeQuestions = questions.filter(question => question.examId === exam.id);
  const examPresets = presets.filter(preset => preset.examId === exam.id);
  const preset = examPresets.find(item => item.id === presetId);
  const questionById = useMemo(() => new Map([...builtInQuestions, ...questions].map(question => [question.id, question])), [questions]);
  // Results saved before questionIds existed only know the questions that were answered.
  const resultQuestions = result ? (result.questionIds ?? Object.keys(result.answers)).flatMap(id => questionById.get(id) ?? []) : [];
  const resultExam = exams.find(item => item.id === result?.examId) || exam;
  const navigate = useCallback((next: View) => {
    if (next === view) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current);
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nextTransition = ++transitionCounter.current;
    setTransitionKey(reducedMotion ? 0 : nextTransition);
    navigationTimer.current = window.setTimeout(() => {
      setView(next);
      const hash = next === "home" ? "" : `#${next}`;
      if (window.location.hash !== hash) window.history.pushState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
      window.scrollTo(0, 0);
    }, reducedMotion ? 0 : 540);
    transitionTimer.current = window.setTimeout(() => setTransitionKey(0), reducedMotion ? 0 : 1150);
  }, [view]);
  useEffect(() => () => {
    if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current);
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);
  useEffect(()=>{
    setHistory(loadHistory());
    const syncFromUrl = () => {
      const candidate = window.location.hash.slice(1) as View;
      const valid: View[] = ["home","practice","bookmarks","setup","exam","result","history","import"];
      setView(valid.includes(candidate) ? candidate : "home");
    };
    syncFromUrl(); window.addEventListener("popstate", syncFromUrl); window.addEventListener("hashchange", syncFromUrl);
    return () => { window.removeEventListener("popstate", syncFromUrl); window.removeEventListener("hashchange", syncFromUrl); };
  },[]);
  const start=()=>{const next=preset ? preset.questions : generateMockExam(exam,activeQuestions,loadSeen(exam.id));recordSeen(exam.id,next.map(q=>q.id));setExamQuestions(next);setResult(null);navigate("exam")};
  const finish=useCallback((answers:Record<string,string[]>,elapsedSeconds:number,flagged:string[])=>{
    const current=examQuestions; let correct=0; const tagStats:ExamResult["tagStats"]={};
    current.forEach(q=>{const a=answers[q.id]||[];const right=a.length===q.correctChoiceIds.length&&a.every(x=>q.correctChoiceIds.includes(x));if(right)correct++;q.tags.forEach(tag=>{tagStats[tag]??={correct:0,total:0};tagStats[tag].total++;if(right)tagStats[tag].correct++})});
    const next:ExamResult={id:crypto.randomUUID(),examId:exam.id,completedAt:new Date().toISOString(),score:Math.round(correct/current.length*100),correct,total:current.length,elapsedSeconds,tagStats,answers,flagged,questionIds:current.map(q=>q.id)};setResult(next);setResultFrom("exam");setHistory(saveResult(next));navigate("result");
  },[examQuestions,navigate,exam.id]);
  let content:React.ReactNode=<Home setView={navigate}/>;
  if(view==="practice")content=<Practice questions={activeQuestions} exam={exam}/>;
  if(view==="bookmarks")content=<Practice questions={activeQuestions} exam={exam} savedOnly/>;
  if(view==="setup")content=<ExamSetup exam={exam} presets={examPresets} presetId={preset?.id ?? null} setPresetId={setPresetId} reveal={reveal} setReveal={setReveal} start={start}/>;
  if(view==="exam")content=<ExamRunner exam={exam} questions={examQuestions} reveal={reveal} onFinish={finish}/>;
  if(view==="result"&&result)content=<Results key={result.id} result={result} questions={resultQuestions} exam={resultExam} setView={navigate} back={resultFrom==="history"?{view:"history",label:"Back to history"}:{view:"home",label:"Back home"}}/>;
  if(view==="history")content=<HistoryView history={history} setHistory={setHistory} exams={exams} onOpen={r=>{setResult(r);setResultFrom("history");navigate("result")}}/>;
  if(view==="import")content=<ImportQuestions activeCount={questions.length} builtInCount={builtInQuestions.length} onActivate={bank=>setQuestions(bank || builtInQuestions)} setView={navigate}/>;
  return <AppShell view={view} setView={navigate} transitionKey={transitionKey} exams={exams} examId={exam.id} onExamChange={id => { setSelectedExamId(id); navigate("practice"); }}>{content}</AppShell>;
}
