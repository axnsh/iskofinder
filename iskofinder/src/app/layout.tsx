import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const title = "IskoFinder: PH scholarships and entrance exam dates";
const description = "Find Philippine scholarship deadlines and college entrance exam dates, and track your requirements.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website", locale: "en_PH" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><nav className="mx-auto flex max-w-5xl gap-5 px-4 py-4 font-bold"><Link href="/" className="mr-auto">IskoFinder</Link><Link href="/#listings">Listings</Link><Link href="/guides">Guides</Link></nav>{children}</body></html>;
}
