"use client";
import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/supabase";

type Row = { id: number; item_id: string; field: string; old_value: string | null; new_value: string; quote: string; source: string };

export default function Suggestions({ onApplied }: { onApplied: () => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await db!.from("suggestions").select("*").eq("status", "pending").order("created_at");
    if (error) setMsg(error.message);
    setRows(data ?? []);
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const decide = async (r: Row, approve: boolean) => {
    if (approve) {
      const { error } = await db!.from("items").update({ [r.field]: r.new_value }).eq("id", r.item_id);
      if (error) return setMsg(error.message);
    }
    const { error } = await db!.from("suggestions").update({ status: approve ? "approved" : "rejected" }).eq("id", r.id);
    if (error) return setMsg(error.message);
    await load();
    if (approve) onApplied();
  };

  return (
    <section>
      <h2 className="h2">AI suggestions</h2>
      {rows.length === 0 && <p>Nothing to review.</p>}
      {rows.map((r) => (
        <div key={r.id} className="card mb-3">
          <p><b>{r.item_id}</b> {r.field}: {r.old_value ?? "none"} → <b>{r.new_value}</b></p>
          <p className="text-sm">Page says: {r.quote}</p>
          <a className="link" href={r.source} target="_blank" rel="noreferrer">Check source</a>
          <div className="flex gap-2"><button className="btn" onClick={() => decide(r, true)}>Approve</button><button className="btn" onClick={() => decide(r, false)}>Reject</button></div>
        </div>
      ))}
      <p role="status">{msg}</p>
    </section>
  );
}
