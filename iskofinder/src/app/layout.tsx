import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const title = "IskoFinder";
const description = "Find Philippine scholarship deadlines and college entrance exam dates, and track your requirements.";
export const metadata: Metadata = { icons: { icon: "/icon.svg" }, title, description, openGraph: { title, description, type: "website", locale: "en_PH" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><header className="sticky top-0 z-40 border-b border-slate-200 bg-white"><nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3 text-sm font-semibold"><Link href="/" className="mr-auto text-xl font-extrabold">🎓 IskoFinder</Link><Link href="/">Listings</Link><Link href="/review" className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700">IskoTrainer</Link><Link href="/guides">Guides</Link></nav></header>{children}<footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">Made by Axl Nash Alcoba 2026</footer></body></html>;
}
