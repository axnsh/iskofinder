import { readFileSync } from "fs";
import path from "path";
import { fmt, getItems } from "@/lib/items";

export const revalidate = 3600;

export async function GET() {
  const { items } = await getItems();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const clean = (v: string) => v.replace(/[<>"`]/g, "");
  const date = (d: string | null) => (d ? fmt(d) : "Not announced");
  const data = items.map((i) => ({
    id: clean(i.id),
    title: clean(i.name),
    school: clean(i.org),
    type: i.kind === "exam" ? "Entrance Exam" : "Scholarship",
    region: i.region === "Davao" ? "Davao Region" : i.region === "Luzon" ? "NCR" : clean(i.region),
    yearLevel: i.levels.includes("college") ? "Undergraduate" : "Incoming Freshman",
    course: i.stem ? "STEM / CS / Engineering" : "All Courses",
    opens: date(i.opens), opensDate: i.opens ?? "9999",
    deadline: date(i.closes), deadlineDate: i.closes ?? "9999",
    exam: date(i.exam),
    note: clean(i.note),
    status: i.closes && today > i.closes ? "Closed" : i.opens && today < i.opens ? "Opening Soon" : i.opens ? "Open Now" : "Check Dates",
    eligibility: clean(`${i.note} ${i.benefits}`),
    url: i.url?.startsWith("https://") ? clean(i.url) : `/items/${clean(i.id)}`,
    requirements: i.requirements.length ? i.requirements.map(clean) : ["Check the official page for requirements"],
  }));
  const next = items.map((i) => i.opens).filter((d): d is string => !!d && d > today).sort()[0];
  const html = readFileSync(path.join(process.cwd(), "src/template.html"), "utf8")
    .replace("__DATA__", () => JSON.stringify(data))
    .replace("__COUNT__", String(data.length))
    .replace("__NEXT__", next ? fmt(next) : "See listings");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
