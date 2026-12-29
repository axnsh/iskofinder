import { notFound } from "next/navigation";
import Hero from "@/components/Hero";
import Calendar from "@/components/Calendar";
import Report from "@/components/Report";
import { getItems } from "@/lib/items";

export const revalidate = 3600;
type Props = { params: Promise<{ id: string }> };
const find = async (p: Props["params"]) => { const { id } = await p; return (await getItems()).items.find((i) => i.id === id); };
export async function generateMetadata({ params }: Props) {
  const i = await find(params);
  return i ? { title: `${i.name} | IskoFinder`, description: `${i.org}. ${i.note}` } : {};
}

export default async function Page({ params }: Props) {
  const i = await find(params);
  if (!i) notFound();
  return (
    <>
    <Hero tag={i.kind === "exam" ? "Entrance exam" : "Scholarship"} title={i.name} sub={`${i.org} · ${i.region}`} />
    <article className="card mx-auto my-10 max-w-3xl">
      <p className="my-4">{i.note}</p>
      {i.opens && <Calendar title={`${i.name} applications open`} date={i.opens} />}
      {i.closes && <Calendar title={`${i.name} deadline`} date={i.closes} />}
      {i.exam && <Calendar title={`${i.name} exam`} date={i.exam} />}
      {i.benefits && <><h2 className="h2">Benefits</h2><p>{i.benefits}</p></>}
      <h2 className="h2">Requirements</h2>
      {i.requirements.length ? <ul className="list-disc pl-5">{i.requirements.map((r) => <li key={r}>{r}</li>)}</ul> : <p>Not listed here yet. Check the official page.</p>}
      <h2 className="h2">How to apply</h2>
      <ol className="list-decimal pl-5"><li>Read the official announcement and check that you qualify.</li><li>Prepare the requirements.</li><li>Submit before the deadline and keep proof of your submission.</li></ol>
      {i.url && <a className="btn" href={i.url} target="_blank" rel="noreferrer">Official page</a>}
      <Report id={i.id} />
    </article>
    </>
  );
}
