import Finder from "@/components/Finder";
import { getItems } from "@/lib/items";

export const revalidate = 3600;

export default async function Page() {
  const { items, live } = await getItems();
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-4xl font-black tracking-tight">IskoFinder</h1>
      <p className="mt-2">Scholarship and college entrance exam dates in the Philippines.</p>
      <Finder items={items} />
      <footer className="mt-10 text-sm">
        Dates were collected on December 22, 2026 and can change. Confirm on the official page.
        {!live && " Showing the bundled list."} Supports UN SDG 4, Quality Education.
      </footer>
    </main>
  );
}
