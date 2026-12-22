"use client";
import { useState } from "react";
import { db } from "@/lib/supabase";
export default function Report({ id }: { id: string }) {
  const [text, setText] = useState(""), [msg, setMsg] = useState("");
  if (!db) return null;
  const send = async () => {
    const { error } = await db!.from("reports").insert({ item_id: id, message: text.trim() });
    setMsg(error ? "Could not send. Please try again." : "Thank you. Your report was sent.");
    if (!error) setText("");
  };
  return (
    <details className="mt-8"><summary className="cursor-pointer font-bold">Report outdated information</summary>
      <textarea className="field mt-2 w-full" maxLength={500} aria-label="What is outdated?" placeholder="What is wrong?" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn" disabled={text.trim().length < 5} onClick={send}>Send report</button>
      <p role="status">{msg}</p>
    </details>
  );
}
