"use client";
import Hero from "@/components/Hero";
import { useState } from "react";
import { db } from "@/lib/supabase";
import type { Item } from "@/lib/items";
import Suggestions from "@/components/Suggestions";

const keys = ["id", "kind", "name", "org", "region", "opens", "closes", "exam", "levels", "stem", "note", "benefits", "url", "requirements"] as const;
const lists = ["levels", "requirements"], dates = ["opens", "closes", "exam"];
type Form = Record<string, string>;
const blank: Form = { kind: "exam", region: "Davao", levels: "g12; shsgrad", stem: "false" };

export default function Admin() {
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [reports, setReports] = useState<{ id: number; item_id: string; message: string }[]>([]);
  const [form, setForm] = useState<Form>(blank);
  const [msg, setMsg] = useState("");
  if (!db) return <p className="p-8">Connect Supabase to use the admin page.</p>;

  const load = async () => {
    const a = await db!.from("items").select("*").order("name");
    const b = await db!.from("reports").select("*").order("created_at", { ascending: false });
    setItems((a.data ?? []) as Item[]);
    setReports(b.data ?? []);
  };
  const login = async () => {
    const { error } = await db!.auth.signInWithPassword({ email, password });
    if (error) return setMsg(error.message);
    const { data } = await db!.from("admins").select("user_id");
    if (!data?.length) return setMsg("This account is not an admin.");
    setMsg("");
    await load();
  };
  const pick = (id: string) => {
    const i = items?.find((x) => x.id === id);
    setForm(i ? Object.fromEntries(keys.map((k) => [k, Array.isArray(i[k]) ? (i[k] as string[]).join("; ") : String(i[k] ?? "")])) : blank);
  };
  const save = async () => {
    const row = Object.fromEntries(keys.map((k) => {
      const v = (form[k] ?? "").trim();
      if (lists.includes(k)) return [k, v.split(";").map((s) => s.trim()).filter(Boolean)];
      if (k === "stem") return [k, v === "true"];
      return [k, v || (dates.includes(k) || k === "url" ? null : "")];
    }));
    if (!row.id || !row.name) return setMsg("ID and name are required.");
    const { error } = await db!.from("items").upsert(row);
    setMsg(error ? error.message : "Saved. The public pages refresh within an hour.");
    if (!error) await load();
  };

  return (
    <>
    <Hero tag="Owner only" title="Admin" sub="Update listings and review suggestions" />
    <div className="mx-auto max-w-3xl px-6 py-10">
      {!items ? (
        <div className="mt-4 grid gap-2">
          <input className="field" type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="field" type="password" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn" onClick={login}>Sign in</button>
        </div>
      ) : (
        <>
          <select className="field my-4 w-full" aria-label="Listing" onChange={(e) => pick(e.target.value)}>
            <option value="">New listing</option>{items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          {keys.map((k) => (
            <label key={k} className="mb-2 block text-sm font-bold">{k}{lists.includes(k) && " (separate with ;)"}{dates.includes(k) && " (YYYY-MM-DD)"}
              <input className="field w-full font-normal" value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </label>
          ))}
          <button className="btn" onClick={save}>Save</button>
          <Suggestions onApplied={load} />
          <h2 className="h2">Reports</h2>
          {reports.length === 0 && <p>No reports yet.</p>}
          {reports.map((r) => <p key={r.id}><b>{r.item_id}</b>: {r.message}</p>)}
        </>
      )}
      <p role="status" className="mt-3">{msg}</p>
    </div>
    </>
  );
}
