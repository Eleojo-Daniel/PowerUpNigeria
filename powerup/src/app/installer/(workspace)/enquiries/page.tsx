"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import StatusBadge from "@/components/status/StatusBadge";
import { formatDate, formatNaira } from "@/lib/format";
import { listEnquiriesMock } from "@/services/installer.mock";
import { PROPERTY_TYPE_LABELS } from "@/types/assessment";
import type { Enquiry } from "@/types/installer";

export default function EnquiriesPage() {
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [rows, setRows] = useState<Enquiry[]>([]);

  const load = useCallback(() => {
    setState("loading");
    listEnquiriesMock().then((r) => { setRows(r); setState("ready"); }).catch(() => setState("error"));
  }, []);
  useEffect(load, [load]);

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-emerald-950">Enquiries</h1>
      <p className="mt-1 text-slate-700">Customers who asked an installer to check their assessment. Customer contact details appear after you accept an enquiry.</p>

      <div className="mt-6">
        {state === "loading" && <p role="status">Loading enquiries…</p>}
        {state === "error" && (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
            We could not load your enquiries. <button type="button" onClick={load} className="font-semibold underline">Try again</button>
          </div>
        )}
        {state === "ready" && rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-400 bg-white p-10 text-center">
            <h2 className="font-display text-xl font-semibold text-emerald-950">No enquiries yet</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-700">New enquiries appear here when a customer requests installer verification. In this prototype, they only appear if the customer used the same browser.</p>
          </div>
        )}
        {state === "ready" && rows.length > 0 && (
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-emerald-950/10">
            <table className="w-full min-w-[40rem] text-left">
              <caption className="sr-only">Customer enquiries</caption>
              <thead><tr className="border-b border-slate-200 text-sm text-slate-600">
                <th scope="col" className="px-4 py-3 font-medium">Reference</th><th scope="col" className="px-4 py-3 font-medium">Location</th><th scope="col" className="px-4 py-3 font-medium">Property</th><th scope="col" className="px-4 py-3 font-medium">Budget</th><th scope="col" className="px-4 py-3 font-medium">Received</th><th scope="col" className="px-4 py-3 font-medium">Status</th><th scope="col" className="px-4 py-3"><span className="sr-only">Action</span></th>
              </tr></thead>
              <tbody>
                {rows.map(({ assessment: a, verification: v, state: s }) => (
                  <tr key={a.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-mono text-sm">ENQ-{a.id.slice(0, 6).toUpperCase()}</td>
                    <td className="px-4 py-3">{a.area}, {a.city}</td>
                    <td className="px-4 py-3">{PROPERTY_TYPE_LABELS[a.propertyType]}</td>
                    <td className="px-4 py-3">{a.budgetMax !== null ? `Up to ${formatNaira(a.budgetMax)}` : "Not given"}</td>
                    <td className="px-4 py-3">{formatDate(v.requestedAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3 text-right"><Link href={`/installer/enquiries/${a.id}`} className="font-semibold text-emerald-900 underline">Review<span className="sr-only"> ENQ-{a.id.slice(0, 6).toUpperCase()}</span></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}