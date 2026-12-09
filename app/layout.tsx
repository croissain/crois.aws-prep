import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { AppStateProvider } from "@/components/AppState";

export const metadata: Metadata = {
  title: "crois.aws-prep | AWS Exam Prep",
  description: "A calm, focused place to prepare for AWS certification exams."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><AppStateProvider><AppShell>{children}</AppShell></AppStateProvider></body></html>;
}
