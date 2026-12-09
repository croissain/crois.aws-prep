"use client";

import { ArrowUp, Bookmark, BookOpen, ChevronDown, Clock3, History, Moon, Sun, Cloud, Upload } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { exams, href } from "@/lib/catalog";
import { AppLink, useApp } from "./AppState";

type Section = "home" | "practice" | "saved" | "exam" | "history" | "import";
const sectionOf = (pathname: string): Section => pathname.startsWith("/history") ? "history" : pathname === "/import" ? "import" : (["practice", "saved", "exam"] as const).find(part => pathname.split("/")[2] === part) ?? "home";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { exam, navigate, transitionKey } = useApp();
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const running = pathname === href.run(exam);
  const nav = useMemo<{ section: Section; href: string; icon: (size: number) => React.ReactNode; text: string; short: string }[]>(() => [
    { section: "practice", href: href.practice(exam), icon: size => <BookOpen size={size}/>, text: "Practice", short: "Practice" },
    { section: "exam", href: href.setup(exam), icon: size => <Clock3 size={size}/>, text: "Mock exam", short: "Exam" },
    { section: "history", href: href.history, icon: size => <History size={size}/>, text: "History", short: "History" },
    { section: "saved", href: href.saved(exam), icon: size => <Bookmark size={size}/>, text: "Saved", short: "Saved" },
    { section: "import", href: href.import, icon: size => <Upload size={size}/>, text: "Import", short: "Import" }
  ], [exam]);
  const [dark, setDark] = useState(false);
  const [bootPhase, setBootPhase] = useState<"loading" | "leaving" | "done">("loading");
  useEffect(() => {
    const saved = localStorage.getItem("crois.aws-prep:theme") || localStorage.getItem("kumogaku:theme");
    const next = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(next); document.documentElement.classList.toggle("dark", next);
  }, []);
  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setBootPhase("leaving"), 700);
    const doneTimer = window.setTimeout(() => setBootPhase("done"), 1400);
    return () => { window.clearTimeout(leaveTimer); window.clearTimeout(doneTimer); };
  }, []);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const backToTop = () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const toggle = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); localStorage.setItem("crois.aws-prep:theme", n ? "dark" : "light"); };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches("input, select, textarea") || target.isContentEditable || event.metaKey || event.ctrlKey || event.altKey) return;
      const destination = /^[1-9]$/.test(event.key) ? nav[Number(event.key) - 1] : undefined;
      if (destination) { event.preventDefault(); navigate(destination.href); }
      if (event.key === "/" && (section === "practice" || section === "saved")) { event.preventDefault(); document.querySelector<HTMLInputElement>('input[placeholder="Search questions"]')?.focus(); }
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest("button, select, a")) return;
      const vibrate = navigator.vibrate;
      if (typeof vibrate !== "function") return;
      try { navigator.vibrate(8); } catch { /* Haptics are optional. */ }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerup", onPointerUp);
    return () => { window.removeEventListener("keydown", onKeyDown); document.removeEventListener("pointerup", onPointerUp); };
  }, [navigate, nav, section]);

  return <div className="min-h-screen bg-kinari text-sumi transition-colors dark:bg-[#151714] dark:text-[#f2f0e9]">
    {bootPhase !== "done" && <div className={`loading-curtain ${bootPhase === "leaving" ? "is-leaving" : ""}`} aria-hidden="true"><div className="loading-curtain__top"/><div className="loading-curtain__line"/><div className="loading-curtain__bottom"/></div>}
    {transitionKey > 0 && <div key={transitionKey} className="page-stair" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => <span key={index}/>)}</div>}
    <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-full bg-ai px-4 py-2 text-sm text-white transition focus:translate-y-0">Skip to content</a>
    <header className="progressive-header sticky top-0 z-40">
      <div className="relative z-10 mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <AppLink href={href.home} className="flex items-center gap-2.5 text-left">
          <span className="grid size-8 place-items-center rounded-full bg-ai text-white"><Cloud size={17} strokeWidth={1.8}/></span>
          <span><b className="block font-semibold leading-none tracking-[.04em]">crois.aws-prep</b><small className="mt-1 block text-[9px] tracking-[.16em] text-black/50 dark:text-white/45">AWS PREP</small></span>
        </AppLink>
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map(item => <Nav key={item.section} active={section === item.section} href={item.href} icon={item.icon(16)} text={item.text}/>)}
        </nav>
        <div className="flex items-center gap-2">
          <label className="relative"><select aria-label="Select certification" value={exam.id} onChange={event => navigate(href.practice(exams.find(item => item.id === event.target.value) ?? exam))} className="max-w-32 appearance-none rounded-full border border-black/10 bg-transparent py-1.5 pl-3 pr-9 text-xs text-black/60 outline-none dark:border-white/10 dark:text-white/60 sm:max-w-none">{exams.map(item => <option key={item.id} value={item.id} className="text-sumi">{item.code}</option>)}</select><ChevronDown aria-hidden="true" size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/45 dark:text-white/45"/></label>
          <button aria-label="Toggle theme" onClick={toggle} className="grid size-9 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
        </div>
      </div>
    </header>
    <main id="main-content" tabIndex={-1}>{children}</main>
    {!running && <footer className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-black/10 px-5 py-8 text-xs text-black/45 dark:border-white/10 dark:text-white/40 sm:flex-row sm:items-center sm:justify-between lg:px-8"><span>© 2026 crois.aws-prep - Make with goût by croissain</span><span>AWS and related marks are trademarks of Amazon.com, Inc.</span></footer>}
    <button aria-label="Back to top" tabIndex={showTop ? 0 : -1} aria-hidden={!showTop} onClick={backToTop} className={`fixed right-5 z-40 grid size-11 place-items-center rounded-full border border-black/10 bg-white/90 text-black/60 shadow-soft backdrop-blur-xl transition duration-300 hover:border-ai hover:text-ai dark:border-white/10 dark:bg-[#23251f]/95 dark:text-white/60 md:bottom-6 md:right-6 ${running ? "bottom-40 lg:bottom-6" : "bottom-24"} ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}><ArrowUp size={18}/></button>
    <nav className="fixed inset-x-3 bottom-3 z-50 flex justify-around rounded-2xl border border-black/10 bg-white/90 p-1.5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-[#23251f]/95 md:hidden">
      {nav.map(item => <MobileNav key={item.section} active={section === item.section} href={item.href} icon={item.icon(18)} text={item.short}/>)}
    </nav>
  </div>;
}

function Nav({ active, href, icon, text }: { active: boolean; href: string; icon: React.ReactNode; text: string }) {
  return <AppLink href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${active ? "bg-ai text-white" : "text-black/55 hover:bg-black/5 dark:text-white/55 dark:hover:bg-white/5"}`}>{icon}{text}</AppLink>;
}
function MobileNav({ active, href, icon, text }: { active: boolean; href: string; icon: React.ReactNode; text: string }) {
  return <AppLink href={href} aria-current={active ? "page" : undefined} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] ${active ? "bg-ai text-white" : "text-black/50 dark:text-white/50"}`}>{icon}{text}</AppLink>;
}
