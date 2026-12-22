import type { Metadata } from "next";
import "./globals.css";

const title = "IskoFinder: PH scholarships and entrance exam dates";
const description = "Find Philippine scholarship deadlines and college entrance exam dates, and track your requirements.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website", locale: "en_PH" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
