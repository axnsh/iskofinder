"use client";
import { fmt } from "@/lib/items";
export default function Calendar({ title, date }: { title: string; date: string }) {
  const day = date.replaceAll("-", "");
  const end = new Date(Date.parse(date) + 864e5).toISOString().slice(0, 10).replaceAll("-", "");
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${day}/${end}`;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IskoFinder//EN", "BEGIN:VEVENT", `UID:${day}-${encodeURIComponent(title)}@iskofinder`, `DTSTAMP:${day}T000000Z`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${title}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return <p className="text-sm">{title}: {fmt(date)}. <a className="link" href={google} target="_blank" rel="noreferrer">Google Calendar</a> · <a className="link" download="iskofinder.ics" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}>Download .ics</a></p>;
}
