import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "ReadForge — Speed Reading Trainer",
  description: "Paste any text and train yourself to read 2-4x faster with RSVP word flashing, optimal-recognition-point highlighting, WPM control and session stats. Free, no sign-up, 100% client-side.",
  keywords: ["speed reading", "rsvp reader", "read faster", "wpm trainer", "speed reading app"],
  openGraph: { title: "ReadForge — Speed Reading Trainer", description: "Paste text. Words flash. You read 2-4x faster. Free and private.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="bg-stone-100 text-slate-900 antialiased">{children}</body></html>);
}
