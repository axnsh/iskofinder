"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Formula from "@/components/Formula";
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
  const [streak, setStreak] = useState(0);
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
    const a = (await db.from("attempts").select("score, created_at")).data ?? [];
    setXp(Math.round(a.reduce((s, r) => s + Math.max(0, Number(r.score)) * 10, 0)));
    const day = (t: number) => new Date(t).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
    const days = new Set(a.map((r) => day(Date.parse(r.created_at))));
    let t = Date.now(), n = 0;
    if (!days.has(day(t))) t -= 864e5;
    while (days.has(day(t))) { n++; t -= 864e5; }
    setStreak(n);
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

  const signIn = () => db?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/review` } });
  const tile = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
  const lift = `${tile} text-left transition hover:-translate-y-1 hover:shadow-lg`;
  const h2 = "mb-3 mt-10 font-display text-2xl font-extrabold";
  const deck = cards.filter((c) => c[0] === subject), current = deck[card % deck.length];
  const icons: Record<Subject, string> = { Math: "📐", Science: "🔬", Language: "✍️", Reading: "📖" };

  const rail = (
    <aside className="space-y-4">
      <div className="rounded-2xl bg-[#0F1E46] p-6 text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FFB800]">Your progress</p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-center">
          <p className="rounded-xl bg-white/10 p-3 text-3xl font-black">⭐ {xp}<span className="block text-xs font-medium">XP</span></p>
          <p className="rounded-xl bg-white/10 p-3 text-3xl font-black">🔥 {streak}<span className="block text-xs font-medium">day streak</span></p>
        </div>
        {user ? (
          <div className="mt-4">
            <input className="w-full rounded-lg bg-white px-3 py-2 text-sm text-[#0F1E46]" aria-label="Nickname" placeholder="Leaderboard nickname" maxLength={20} value={nick} onChange={(e) => setNick(e.target.value)} />
            <div className="mt-2 flex justify-between text-sm underline"><button onClick={async () => { const { error } = await db!.from("profiles").upsert({ id: user.id, nickname: nick.trim() }); setMsg(error ? "Use 3 to 20 characters." : "Saved."); await refresh(user); }}>Save nickname</button><button onClick={async () => { await db!.auth.signOut(); setXp(0); setStreak(0); setNick(""); }}>Sign out</button></div>
          </div>
        ) : <button className="mt-4 w-full rounded-full bg-[#FFB800] px-4 py-3 font-bold text-[#0F1E46]" onClick={signIn}>Sign in with Google</button>}
        <p className="mt-2 text-sm" role="status">{msg}</p>
      </div>
      <div className={tile}>
        <h2 className="font-display text-lg font-extrabold">🏆 Weekly leaderboard</h2>
        {board.length === 0 ? <p className="mt-2 text-sm text-slate-500">No scores yet. Be the first!</p> : (
          <ol className="mt-3 space-y-2">{board.map((r, i) => <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm"><span className="w-6 text-center font-bold">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span><span className="mr-auto font-semibold">{r.nickname}</span><span className="font-bold text-[#1E63FF]">{r.xp} XP</span></li>)}</ol>
        )}
      </div>
    </aside>
  );

  const hero = (
    <header className="border-b border-slate-200 bg-gradient-to-br from-[#FFF8E1] via-white to-[#EFF4FF]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:grid-cols-[1.3fr_1fr]">
        <div>
          {exam && <button className="mb-4 block text-sm font-bold text-[#1E63FF]" onClick={() => setExam(false)}>← All exams</button>}
          <p className="inline-block rounded-full border border-blue-200 bg-[#EFF4FF] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1E63FF]">● {exam ? "Unofficial practice" : "Free entrance exam practice"}</p>
          <h1 className="mt-5 font-display text-5xl font-extrabold tracking-tight md:text-6xl">{exam ? "UPCAT" : "IskoTrainer"}</h1>
          <p className="mt-2 font-display text-2xl font-bold text-[#1E63FF] md:text-3xl">{exam ? "Train for the big day" : "Practice today, pass tomorrow"}</p>
          <p className="mt-4 max-w-xl text-lg text-slate-600">Flip flashcards, take quick quizzes and face a timed mock exam. All questions are original, not from any real exam.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="rounded-full bg-[#FFB800] px-7 py-3 font-bold" onClick={() => { if (exam) setIntro(true); else setExam(true); setTimeout(() => document.getElementById("start")?.scrollIntoView({ behavior: "smooth" }), 50); }}>{exam ? "Take the mock exam" : "Start training"} ↓</button>
          </div>
          <div className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">{[`🃏 ${cards.length} flashcards`, "⚡ Subject quizzes", "⏱ 100-item mock"].map((x) => <span key={x} className="rounded-xl border border-slate-200 bg-white px-4 py-2">{x}</span>)}</div>
        </div>
        <div aria-hidden className="relative mx-auto hidden size-72 place-items-center rounded-full bg-[#0F1E46] text-8xl ring-[16px] ring-blue-100 md:grid">
          🧠
          <span className="absolute -right-6 top-6 h-12 w-32 -rotate-45 rounded-full bg-[#FFB800]" />
          <span className="absolute -left-4 bottom-8 h-10 w-28 -rotate-45 rounded-full bg-[#1E63FF]" />
          <span className="absolute -left-10 top-10 rounded-2xl bg-white px-4 py-2 text-sm font-bold shadow-lg">🔥 Keep your streak</span>
          <span className="absolute -right-10 bottom-10 rounded-2xl bg-white px-4 py-2 text-sm font-bold shadow-lg">🏆 Earn XP</span>
        </div>
      </div>
    </header>
  );

  return (
    <>
      {hero}
      <div id="start" className="mx-auto grid max-w-7xl scroll-mt-20 gap-8 px-6 py-10 lg:grid-cols-[1fr_320px]">
        <main className="min-w-0">
          {!exam ? (
            <>
              <h2 className="mb-3 font-display text-2xl font-extrabold">What shall we <span className="text-[#1E63FF]">study?</span></h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <button className={lift} onClick={() => { setExam(true); window.scrollTo(0, 0); }}><span className="text-4xl">🌻</span><span className="mt-3 block font-display text-2xl font-extrabold">UPCAT</span><span className="block text-sm text-slate-500">University of the Philippines</span><span className="mt-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Ready to train →</span></button>
                {[["🦅", "USEPAT", "University of Southeastern Philippines"], ["🔬", "DOST-SEI", "Science and technology scholarship"], ["💙", "ACET", "Ateneo de Manila University"]].map(([icon, name, school]) => <div key={name} className={`${tile} opacity-60`}><span className="text-4xl">{icon}</span><span className="mt-3 block font-display text-2xl font-extrabold">{name}</span><span className="block text-sm text-slate-500">{school}</span><span className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">Coming soon</span></div>)}
              </div>
              <h2 className={h2}>How it <span className="text-[#FFB800]">works</span></h2>
              <div className="grid gap-4 sm:grid-cols-3">{[["🃏", "Learn", "Flip cards to lock in formulas and key ideas."], ["⚡", "Practice", "Quiz one subject and read the hints."], ["🎯", "Test", "Take the timed mock and aim to pass."]].map(([i, t, d]) => <div key={t} className={tile}><span className="text-3xl">{i}</span><p className="mt-2 font-display text-lg font-extrabold">{t}</p><p className="text-sm text-slate-500">{d}</p></div>)}</div>
            </>
          ) : (
            <>
              <h2 className="mb-3 font-display text-2xl font-extrabold">🎯 Practice and <span className="text-[#1E63FF]">mock exam</span></h2>
              <div className="grid gap-3 sm:grid-cols-4">{subjects.map((s) => <button key={s} aria-pressed={s === subject} className={`${lift} !p-4 ${s === subject ? "!border-[#FFB800] !bg-[#FFF8E1]" : ""}`} onClick={() => { setSubject(s); setCard(0); setFlipped(false); }}><span className="text-3xl">{icons[s]}</span><span className="mt-1 block font-bold">{s}</span></button>)}</div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="rounded-full border-2 border-[#0F1E46] px-6 py-3 font-bold" onClick={() => start("quiz")}>⚡ Start {subject} quiz</button>
                <button className="rounded-full bg-[#FFB800] px-6 py-3 font-bold" onClick={() => setIntro(true)}>⏱ 100-item mock exam</button>
              </div>
              {intro && <div className="mt-4 rounded-2xl border-2 border-[#FFB800] bg-[#FFF8E1] p-5" role="alert"><p className="font-display text-xl font-extrabold">Before you start</p><p>100 items (25 per subject), 80 minutes. Right answers earn <b className="text-emerald-700">+1</b>, wrong answers lose <b className="text-red-600">0.25</b>, blanks lose nothing. You need <b className="text-[#1E63FF]">{PASS} points</b> to pass (our practice goal, not UP’s).</p><button className="mt-3 rounded-full bg-[#0F1E46] px-6 py-2 font-bold text-white" onClick={() => start("mock")}>Start timer</button></div>}
              <h2 className={h2}>🃏 {subject} <span className="text-[#1E63FF]">flashcards</span></h2>
              <div className="mb-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-[#1E63FF] transition-all" style={{ width: `${(((card % deck.length) + 1) / deck.length) * 100}%` }} /></div>
              <button className={`min-h-56 w-full rounded-3xl p-8 font-display text-2xl font-extrabold shadow-lg ${flipped ? "bg-[#FFF8E1]" : "bg-[#0F1E46] text-white"}`} onClick={() => setFlipped(!flipped)}><Formula text={flipped ? current[2] : current[1]} /><span className="mt-4 block text-xs font-medium opacity-70">{(card % deck.length) + 1} of {deck.length} · tap to flip</span></button>
              <button className="mt-3 rounded-full bg-[#1E63FF] px-6 py-2 font-bold text-white" onClick={() => { setCard(card + 1); setFlipped(false); }}>Next card →</button>
              <h2 className={h2}>📋 The real <span className="text-[#FFB800]">exam</span></h2>
              <p className="mb-3 text-slate-600">Math, Science, Language Proficiency and Reading Comprehension, in English and Filipino.</p>
              <div className="grid grid-cols-2 gap-3">{rules.map(([name, items, time]) => <div key={name} className={tile}><p className="text-sm font-semibold text-slate-500">{name}</p><p className="font-display text-3xl font-extrabold text-[#1E63FF]">{items}</p><p className="text-sm">items · {time}</p></div>)}</div>
              <p className="mt-2 text-xs text-slate-500">Typical figures from test-taker accounts. UP does not publish them.</p>
              <div className="mt-3 rounded-2xl bg-[#EFF4FF] p-5"><p className="font-bold">⚖️ Scoring</p><p className="text-sm">Commonly reported: right minus ¼ of wrong; blanks cost nothing. UP has not confirmed this here. Admission uses the University Predicted Grade, which also counts high school grades, so there is no official passing percentage.</p></div>
              <h2 className={h2}>📚 Free <span className="text-[#1E63FF]">reviewers</span></h2>
              <div className="grid gap-3 sm:grid-cols-2">{reviewers.map(([name, url]) => <a key={url} className={`${lift} font-semibold`} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
            </>
          )}
        </main>
        {rail}
      </div>
    </>
  );
}
