import seed from "@/data/seed.json";
import { db } from "./supabase";
export type Item = { id: string; kind: string; name: string; org: string; region: string; benefits: string; opens: string | null; closes: string | null; exam: string | null; levels: string[]; stem: boolean; note: string; url: string | null; requirements: string[] };
export async function getItems(): Promise<{ items: Item[]; live: boolean }> {
  if (db) {
    const { data, error } = await db.from("items").select("*");
    if (!error && data?.length) return { items: data as Item[], live: true };
    console.error("Supabase unavailable, using bundled data", error?.message);
  }
  return { items: seed as Item[], live: false };
}
export const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
