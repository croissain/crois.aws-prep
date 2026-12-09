"use client";
import { useEffect, useState } from "react";
import { HistoryView } from "@/components/HistoryView";
import { loadHistory } from "@/lib/storage";
import { ExamResult } from "@/lib/types";

export default function HistoryPage() {
  const [history, setHistory] = useState<ExamResult[] | null>(null);
  useEffect(() => setHistory(loadHistory()), []);
  return history && <HistoryView history={history} setHistory={setHistory}/>;
}
