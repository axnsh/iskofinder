export const metadata = { title: "Guides | IskoFinder" };
const guides = [
  ["Prepare your documents early", ["Get your PSA birth certificate and school records.", "Keep clear scans and several ID photos.", "Ask early for certificates that need a signature."]],
  ["Study for entrance exams", ["Take a timed practice test to find weak areas.", "Study a little every day: math, science, English and reading.", "Sleep well and prepare your permit the night before."]],
  ["Avoid missing out", ["Apply to more than one school and scholarship.", "Save deadlines to your calendar with an earlier reminder.", "Confirm dates on official pages and be careful of anyone asking for a fee to guarantee a slot."]],
] as const;

export default function Guides() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-black">Guides</h1>
      {guides.map(([title, tips]) => <section key={title}><h2 className="h2">{title}</h2><ul className="list-disc pl-5">{tips.map((t) => <li key={t}>{t}</li>)}</ul></section>)}
    </div>
  );
}
