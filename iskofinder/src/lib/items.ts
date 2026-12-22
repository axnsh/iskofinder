import { createClient } from "@supabase/supabase-js";
import seed from "@/data/seed.json";

export type Item = {
  id: string; kind: "scholarship" | "exam"; name: string; org: string;
  opens: string | null; closes: string | null; exam: string | null;
  levels: string[]; stem: boolean; note: string; url: string | null; requirements: string[];
};

export async function getItems(): Promise<{ items: Item[]; live: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    const { data, error } = await createClient(url, key).from("items").select("*");
    if (!error && data?.length) return { items: data as Item[], live: true };
    console.error("Supabase unavailable, using bundled data", error?.message);
  }
  return { items: seed as Item[], live: false };
}
