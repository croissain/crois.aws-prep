import { exams, examSlug } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => exams.map(exam => ({ exam: examSlug(exam) }));

export default function ExamLayout({ children }: { children: React.ReactNode }) { return children; }
