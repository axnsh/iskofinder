"use client";
import { useEffect, useState } from "react";
import type { Item } from "@/lib/items";

const fmt = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function status(i: Item, today: string) {
  if (!today || !i.closes) return { rank: 2, text: "Check the official page" };
  if (i.opens && today < i.opens) return { rank: 1, text: `Opens ${fmt(i.opens)}` };
  if (today > i.closes) return { rank: 3, text: "Applications closed" };
  const days = Math.round((Date.parse(i.closes) - Date.parse(today)) / 864e5);
  return { rank: 0, text: days === 0 ? "Closes today" : `${days} day${days > 1 ? "s" : ""} left` };
}

function useStored(key: string) {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(v)) setList(v);
    } catch {}
  }, [key]);
  const toggle = (v: string) => {
    const next = list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
    setList(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  };
  return [list, toggle] as const;
}

const field = "rounded-lg border-2 border-current bg-transparent px-3 py-2";

export default function Finder({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [level, setLevel] = useState("");
  const [course, setCourse] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [today, setToday] = useState("");
  const [saved, toggleSaved] = useStored("isko-saved");
  const [done, toggleDone] = useStored("isko-done");
  useEffect(() => setToday(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" })), []);

  const shown = items
    .filter((i) =>
      `${i.name} ${i.org}`.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!kind || i.kind === kind) &&
      (!level || i.levels.includes(level)) &&
      (course !== "other" || !i.stem) &&
      (!savedOnly || saved.includes(i.id)))
    .sort((a, b) => status(a, today).rank - status(b, today).rank || (a.closes ?? "9").localeCompare(b.closes ?? "9"));

  return (
    <>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <input className={field} aria-label="Search" placeholder="Search name or school" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} aria-label="Type" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">Scholarships and exams</option><option value="scholarship">Scholarships</option><option value="exam">Entrance exams</option>
        </select>
        <select className={field} aria-label="Your level" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Any year level</option><option value="g11">Grade 11</option><option value="g12">Grade 12</option><option value="shsgrad">Senior high graduate, no college units</option>
        </select>
        <select className={field} aria-label="Intended course" value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">Any course</option><option value="stem">Science or technology course</option><option value="other">Other course</option>
        </select>
      </div>
      <label className="mt-3 flex gap-2"><input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />Show saved only</label>

      {shown.length === 0 && <p className="mt-8" role="status">Nothing matches. Clear the search or a filter.</p>}
      <ul className="mt-4">
        {shown.map((i) => (
          <li key={i.id} className="border-t-2 border-current py-5">
            <p className="font-bold text-blue-700 dark:text-yellow-300">{status(i, today).text}</p>
            <h2 className="text-xl font-bold">{i.name}</h2>
            <p>{i.org}, {i.kind === "exam" ? "entrance exam" : "scholarship"}</p>
            <dl className="my-2 grid grid-cols-[auto_1fr] gap-x-4">
              {([["Opens", i.opens], ["Deadline", i.closes], ["Exam starts", i.exam]] as const).map(([label, d]) =>
                d && <div key={label} className="contents"><dt>{label}</dt><dd>{fmt(d)}</dd></div>)}
            </dl>
            <p>{i.note}</p>
            {i.requirements.length > 0 && (
              <details className="mt-2"><summary className="cursor-pointer font-bold">Requirements checklist</summary>
                {i.requirements.map((r) => (
                  <label key={r} className="mt-1 flex gap-2"><input type="checkbox" checked={done.includes(`${i.id}:${r}`)} onChange={() => toggleDone(`${i.id}:${r}`)} />{r}</label>
                ))}
                <p className="mt-1 text-sm">This may not be the full list.</p>
              </details>
            )}
            <div className="mt-3 flex items-center gap-4">
              <button className={field} aria-pressed={saved.includes(i.id)} onClick={() => toggleSaved(i.id)}>{saved.includes(i.id) ? "Saved" : "Save"}</button>
              {i.url && <a className="underline" href={i.url} target="_blank" rel="noreferrer">Official page</a>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
