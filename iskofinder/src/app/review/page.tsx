"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { db } from "@/lib/supabase";
import { cards, reviewers, subjects, type Subject } from "@/data/trainer";

const PASS = 70, SECONDS = 80 * 60;
type Q = { id: number; subject: string; q: string; options: string[] };
type Result = { points: number; right: number; wrong: number; total: number; items: { id: number; ok: boolean; blank: boolean; note: string }[] };
type Test = { mode: "quiz" | "mock"; subject: Subject; items: Q[]; end: number };
const rules = [["Language Proficiency", "70–80", "40–50 min"], ["Reading Comprehension", "80–120", "50–75 min"], ["Science", "60", "50 min"], ["Mathematics", "60", "75 min"]];

export default function Trainer() {
  const [exam, setExam] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [nick, setNick] = useState("");
  const [xp, setXp] = useState(0);
  const [board, setBoard] = useState<{ nickname: string; xp: number }[]>([]);
  const [subject, setSubject] = useState<Subject>("Math");
  const [card, setCard] = useState(0), [flipped, setFlipped] = useState(false);
  const [intro, setIntro] = useState(false);
  const [test, setTest] = useState<Test | null>(null);
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [tab, setTab] = useState(false);
  const [left, setLeft] = useState(SECONDS);
  const [msg, setMsg] = useState("");
  const sending = useRef(false);

  const refresh = useCallback(async (u: User | null) => {
    if (!db) return;
    setBoard((await db.rpc("leaderboard")).data ?? []);
    if (!u) return;
    setNick((await db.from("profiles").select("nickname").eq("id", u.id).maybeSingle()).data?.nickname ?? "");
    const a = (await db.from("attempts").select("score")).data ?? [];
    setXp(Math.round(a.reduce((s, r) => s + Math.max(0, Number(r.score)) * 10, 0)));
  }, []);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_e, s) => { setUser(s?.user ?? null); setTimeout(() => refresh(s?.user ?? null)); });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const submit = useCallback(async () => {
    if (!test || sending.current) return;
    sending.current = true;
    const { data, error } = await db!.rpc("grade", { p_mode: test.mode, p_subject: test.subject, p_picks: picks });
    sending.current = false;
    if (error) return setMsg("Could not check your answers. Try submitting again.");
    setMsg(""); setResult(data); setTab(false); window.scrollTo(0, 0);
    await refresh(user);
  }, [test, picks, user, refresh]);

  useEffect(() => {
    if (test?.mode !== "mock" || result) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((test.end - Date.now()) / 1000));
      setLeft(s);
      if (!s) void submit();
    }, 1000);
    return () => clearInterval(t);
  }, [test, result, submit]);

  const start = async (mode: "quiz" | "mock") => {
    if (!db) return setMsg("The trainer needs a database connection.");
    const { data, error } = await db.rpc("get_test", { p_mode: mode, p_subject: subject });
    if (error || !data?.length) return setMsg("Questions are not available yet.");
    setMsg(""); setPicks({}); setAt(0); setResult(null); setIntro(false); setLeft(SECONDS);
    setTest({ mode, subject, items: data, end: Date.now() + SECONDS * 1000 });
    window.scrollTo(0, 0);
  };
  const wrap = "mx-auto max-w-3xl px-4 py-8";
  const chip = (on: boolean) => `rounded-lg border px-3 py-2 text-sm font-semibold ${on ? "border-amber-400 bg-amber-100" : "border-slate-200"}`;

  if (test && result) {
    const list = result.items.filter((r) => r.ok === tab);
    return (
      <div className={wrap}>
        <div className="card text-center">
          <p className="text-4xl font-black">{result.points} / {result.total}</p>
          <p className="font-bold">{(test.mode === "mock" ? result.points >= PASS : result.points >= result.total * 0.7) ? "Passed! 🎉" : "Not yet. Review and try again."}</p>
          <p className="text-sm">{result.right} right · {result.wrong} wrong · {result.total - result.right - result.wrong} blank</p>
        </div>
        <div className="my-4 flex gap-2">
          <button className={chip(!tab)} onClick={() => setTab(false)}>Missed ({result.total - result.right})</button>
          <button className={chip(tab)} onClick={() => setTab(true)}>Got right ({result.right})</button>
        </div>
        {list.map((r) => (
          <div key={r.id} className="card mb-3">
            <p className="font-bold">{test.items.find((q) => q.id === r.id)?.q}</p>
            {picks[r.id] && <p className="text-sm">Your answer: {picks[r.id]}</p>}
            <p className="mt-1 text-sm">{r.ok ? "✅ " : r.blank ? "⬜ Blank. Hint: " : "❌ Hint: "}{r.note}</p>
          </div>
        ))}
        <button className="btn" onClick={() => setTest(null)}>Back to UPCAT</button>
      </div>
    );
  }

  if (test) {
    const q = test.items[at], n = test.items.length, answered = Object.keys(picks).length;
    return (
      <div className={wrap}>
        <div className="flex justify-between text-sm font-bold">
          <span>{q.subject} · {at + 1}/{n}</span>
          {test.mode === "mock" && <span role="timer">⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}
        </div>
        <div className="my-2 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-amber-400 transition-all" style={{ width: `${(answered / n) * 100}%` }} /></div>
        <div className="card my-4">
          <p className="text-xl font-bold">{q.q}</p>
          {q.options.map((o) => <button key={o} aria-pressed={picks[q.id] === o} className={`mt-3 block w-full text-left ${chip(picks[q.id] === o)}`} onClick={() => setPicks({ ...picks, [q.id]: o })}>{o}</button>)}
          <button className="link mt-3 text-sm" onClick={() => { const next = { ...picks }; delete next[q.id]; setPicks(next); }}>Leave blank</button>
        </div>
        <div className="flex gap-3">
          <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
          <button className="btn" disabled={at === n - 1} onClick={() => setAt(at + 1)}>Next</button>
          <button className="btn ml-auto" onClick={submit}>Submit ({answered}/{n})</button>
        </div>
        <div className="mt-5 flex flex-wrap gap-1">{test.items.map((x, i) => <button key={x.id} aria-label={`Question ${i + 1}`} className={`h-8 w-8 rounded-md text-xs font-bold ${i === at ? "ring-2 ring-blue-600" : ""} ${picks[x.id] ? "bg-amber-300" : "bg-slate-100"}`} onClick={() => setAt(i)}>{i + 1}</button>)}</div>
        <p role="status">{msg}</p>
      </div>
    );
  }

  if (!exam) return (
    <div className={wrap}>
      <h1 className="text-4xl font-black">IskoTrainer</h1>
      <p className="mt-2 text-blue-600">Practice for your entrance exam</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <button className="card text-left" onClick={() => setExam(true)}><span className="text-xl font-bold">UPCAT</span><span className="block text-sm">Flashcards, quizzes and a 100-item mock →</span></button>
        {["USEPAT", "DOST-SEI", "ACET"].map((x) => <div key={x} className="card opacity-50"><span className="text-xl font-bold">{x}</span><span className="block text-sm">Coming soon</span></div>)}
      </div>
    </div>
  );

  const deck = cards.filter((c) => c[0] === subject), current = deck[card % deck.length];
  return (
    <div className={wrap}>
      <button className="link" onClick={() => setExam(false)}>← All exams</button>
      <h1 className="text-3xl font-black">UPCAT</h1>
      <p className="text-sm">Unofficial practice. Questions are original, not from the real exam.</p>
      <h2 className="h2">Coverage and format</h2>
      <p>Math, Science, Language Proficiency and Reading Comprehension, in English and Filipino.</p>
      <table className="mt-2 w-full text-left text-sm"><tbody><tr><th>Subtest</th><th>Items</th><th>Time</th></tr>{rules.map((r) => <tr key={r[0]} className="border-t border-slate-200">{r.map((c) => <td key={c} className="py-1">{c}</td>)}</tr>)}</tbody></table>
      <p className="mt-2 text-sm">Typical figures from test-taker accounts. UP does not publish them.</p>
      <h2 className="h2">Scoring</h2>
      <p>Commonly reported: right minus ¼ of wrong; blanks cost nothing. UP has not confirmed this here. Admission uses the University Predicted Grade, which also counts high school grades, so there is no official passing percentage.</p>
      <div className="card mt-4">
        {user ? <><p className="font-bold">⭐ {xp} XP</p><div className="mt-2 flex flex-wrap gap-2"><input className="field" aria-label="Nickname" placeholder="Nickname (not your real name)" maxLength={20} value={nick} onChange={(e) => setNick(e.target.value)} /><button className="link" onClick={async () => { const { error } = await db!.from("profiles").upsert({ id: user.id, nickname: nick.trim() }); setMsg(error ? "Use 3 to 20 characters." : "Saved."); await refresh(user); }}>Save</button><button className="link" onClick={() => db!.auth.signOut()}>Sign out</button></div></>
          : <button className="btn !mt-0" onClick={() => db?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/review` } })}>Sign in with Google to save progress</button>}
      </div>
      <h2 className="h2">Flashcards</h2>
      <div className="flex flex-wrap gap-2">{subjects.map((s) => <button key={s} className={chip(s === subject)} onClick={() => { setSubject(s); setCard(0); setFlipped(false); }}>{s}</button>)}</div>
      <button className="card mt-3 min-h-40 w-full text-xl font-bold" onClick={() => setFlipped(!flipped)}>{flipped ? current[2] : current[1]}<span className="mt-3 block text-xs font-normal">{(card % deck.length) + 1}/{deck.length} · tap to flip</span></button>
      <button className="btn" onClick={() => { setCard(card + 1); setFlipped(false); }}>Next card</button>
      <h2 className="h2">Free reviewers</h2>
      <ul className="list-disc pl-5">{reviewers.map(([name, url]) => <li key={url}><a className="link" href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
      <h2 className="h2">Practice and mock exam</h2>
      <button className="btn mr-3" onClick={() => start("quiz")}>{subject} quiz</button>
      <button className="btn" onClick={() => setIntro(true)}>100-item mock exam</button>
      {intro && <div className="card mt-4" role="alert"><p className="font-bold">Before you start</p><p>100 items (25 per subject), 80 minutes. Right answers earn 1 point, wrong answers lose 0.25, blanks lose nothing. You need {PASS} points to pass (our practice goal, not UP’s).</p><button className="btn" onClick={() => start("mock")}>Start timer</button></div>}
      <p role="status">{msg}</p>
      <h2 className="h2">Weekly leaderboard</h2>
      {board.length === 0 ? <p>No scores yet.</p> : <ol className="list-decimal pl-5">{board.map((r, i) => <li key={i}>{r.nickname}: {r.xp} XP</li>)}</ol>}
    </div>
  );
}
