import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const title = "IskoFinder";
const description = "Find Philippine scholarship deadlines and college entrance exam dates, and track your requirements.";
export const metadata: Metadata = { icons: { icon: "/icon.svg" }, title, description, openGraph: { title, description, type: "website", locale: "en_PH" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md"><nav className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-2 px-6 text-sm font-semibold"><Link href="/" className="mr-auto flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight"><img src="/icon.svg" alt="" className="h-9 w-9" />IskoFinder</Link><Link href="/" className="rounded-lg px-4 py-2">Listings</Link><Link href="/review" className="rounded-lg bg-[#EFF4FF] px-4 py-2 text-[#1E63FF]">IskoTrainer</Link><Link href="/guides" className="rounded-lg px-4 py-2">Guides</Link></nav></header>{children}<footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">Made by Axl Nash Alcoba 2026</footer></body></html>;
}
