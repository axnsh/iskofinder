export default function Hero({ tag, title, sub }: { tag: string; title: string; sub: string }) {
  return (
    <header className="border-b border-slate-200 bg-gradient-to-br from-[#FFF8E1] via-white to-[#EFF4FF]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <p className="inline-block rounded-full border border-blue-200 bg-[#EFF4FF] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1E63FF]">● {tag}</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-2 font-display text-xl font-bold text-[#1E63FF]">{sub}</p>
      </div>
    </header>
  );
}
