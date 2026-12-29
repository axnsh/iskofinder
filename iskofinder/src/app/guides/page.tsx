import Hero from "@/components/Hero";
export const metadata = { title: "Guides | IskoFinder" };
const guides = [
  ["Prepare your documents early", ["Get your PSA birth certificate and school records.", "Keep clear scans and several ID photos.", "Ask early for certificates that need a signature."]],
  ["Study for entrance exams", ["Take a timed practice test to find weak areas.", "Study a little every day: math, science, English and reading.", "Sleep well and prepare your permit the night before."]],
  ["Avoid missing out", ["Apply to more than one school and scholarship.", "Save deadlines to your calendar with an earlier reminder.", "Confirm dates on official pages and be careful of anyone asking for a fee to guarantee a slot."]],
] as const;

export default function Guides() {
  return (
    <>
      <Hero tag="Study smarter" title="Guides" sub="Get ready before the deadline" />
      <div className="mx-auto grid max-w-7xl gap-5 px-6 py-10 md:grid-cols-3">
        {guides.map(([title, tips], i) => <section key={title} className="card"><span className="text-4xl">{["🗂️", "🧠", "📅"][i]}</span><h2 className="h2 font-display">{title}</h2><ul className="list-disc space-y-2 pl-5 text-slate-600">{tips.map((t) => <li key={t}>{t}</li>)}</ul></section>)}
      </div>
    </>
  );
}
