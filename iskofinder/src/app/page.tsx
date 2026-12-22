import Finder from "@/components/Finder";
import { getItems } from "@/lib/items";

export const revalidate = 3600;

export default async function Page() {
  const { items, live } = await getItems();
  return (
    <main>
      <header className="mx-auto grid max-w-5xl items-center gap-8 overflow-hidden px-4 py-10 md:grid-cols-2">
        <div>
          <h1 className="text-5xl font-black tracking-tight">IskoFinder</h1>
          <p className="mt-3 text-xl tracking-wide text-blue-600">Your future begins here</p>
          <p className="mt-4">Find scholarship and college entrance exam dates, save them and get your requirements ready.</p>
          <a href="#listings" className="btn">Find opportunities</a>
        </div>
        <div aria-hidden className="relative mx-auto grid size-64 place-items-center rounded-full bg-[#14254c] text-8xl ring-8 ring-blue-100">
          🎓
          <span className="absolute -right-4 top-6 h-10 w-28 -rotate-45 rounded-full bg-amber-400" />
          <span className="absolute -left-4 bottom-8 h-8 w-24 -rotate-45 rounded-full bg-blue-400" />
        </div>
      </header>
      <section id="listings" className="mx-auto max-w-2xl px-4">
        <Finder items={items} />
        <footer className="my-10 text-sm">Listings were collected in December 2026 and can change. Always confirm on the official page.{!live && " Showing the bundled list."} Supports UN SDG 4.</footer>
      </section>
    </main>
  );
}
