"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuotationEditor from "@/components/installer/QuotationEditor";
import SystemOptionCard from "@/components/results/SystemOptionCard";
import PreliminaryBanner from "@/components/status/PreliminaryBanner";
import StatusBadge from "@/components/status/StatusBadge";
import { formatDate, formatNaira } from "@/lib/format";
import { getEnquiryMock, issueFinalQuotationMock, respondToEnquiryMock } from "@/services/installer.mock";
import { getRecommendationMock } from "@/services/recommendation.mock";
import { BEDROOM_LABELS, GRID_SUPPLY_LABELS, PERIOD_LABELS, PROPERTY_TYPE_LABELS } from "@/types/assessment";
import type { Enquiry } from "@/types/installer";
import type { Recommendation } from "@/types/recommendation";

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

export default function EnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [view, setView] = useState<"loading" | "missing" | "error" | "ready">("loading");
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setView("loading");
    try {
      const e = await getEnquiryMock(id);
      if (!e) { setView("missing"); return; }
      setEnquiry(e);
      setRec(await getRecommendationMock(e.assessment));
      setView("ready");
    } catch { setView("error"); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function respond(accept: boolean) {
    setActionError("");
    if (!accept && reason.trim().length < 5) { setReasonError("Give a short reason, so the platform can reassign the enquiry."); document.getElementById("reason")?.focus(); return; }
    setBusy(true);
    try {
      await respondToEnquiryMock(id, accept ? { accept: true } : { accept: false, reason: reason.trim() });
      setEnquiry(await getEnquiryMock(id));
      setDeclining(false);
    } catch (err) { setActionError(err instanceof Error ? err.message : "Something went wrong. Try again."); }
    finally { setBusy(false); }
  }

  async function issue(q: Parameters<typeof issueFinalQuotationMock>[1]) {
    await issueFinalQuotationMock(id, q);
    setEnquiry(await getEnquiryMock(id));
  }

  if (view === "loading") return <p role="status">Loading enquiry…</p>;
  if (view === "missing") return <div><h1 className="font-display text-2xl font-bold text-emerald-950">Enquiry not found</h1><p className="mt-2">It may not be assigned to you.</p><Link href="/installer/enquiries" className="mt-4 inline-block font-semibold text-emerald-900 underline">Back to enquiries</Link></div>;
  if (view === "error" || !enquiry || !rec) return <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">We could not load this enquiry. <button type="button" onClick={load} className="font-semibold underline">Try again</button></div>;

  const { assessment: a, verification: v, state: s } = enquiry;
  const option = (v.optionId === "budget" ? rec.budget : v.optionId === "starter" ? rec.startingPackage : null) ?? rec.full;
  const accepted = s.status === "accepted";

  return (
    <div className="space-y-8">
      <div>
        <Link href="/installer/enquiries" className="text-sm font-medium text-emerald-900 underline">← All enquiries</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold text-emerald-950">ENQ-{a.id.slice(0, 6).toUpperCase()}</h1>
          <StatusBadge status={s.status} />
        </div>
        <p className="mt-1 text-slate-700">Received {formatDate(v.requestedAt)}. The customer asked you to review: <strong>{option.id === "budget" ? "the system that fits their budget" : option.id === "starter" ? "the smallest starting package (a little above their budget)" : "the full system"}</strong>.</p>
      </div>

      {/* Accept or decline */}
      {s.status === "new" && (
        <section aria-labelledby="respond-title" className="rounded-2xl bg-white p-5 ring-1 ring-emerald-950/10 sm:p-6">
          <h2 id="respond-title" className="font-display text-xl font-bold text-emerald-950">Can you take this enquiry?</h2>
          <p className="mt-1 text-slate-700">Accepting reveals the customer's contact details.</p>
          {actionError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-red-800">{actionError}</p>}
          {declining ? (
            <div className="mt-4">
              <label htmlFor="reason" className="block font-medium">Reason for declining</label>
              <textarea id="reason" rows={3} value={reason} onChange={(e) => { setReason(e.target.value); setReasonError(""); }} aria-invalid={reasonError ? true : undefined} aria-describedby={reasonError ? "reason-error" : undefined} className={`mt-1.5 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 ${ring}`} />
              {reasonError && <p id="reason-error" className="mt-1 text-sm font-medium text-red-700">{reasonError}</p>}
              <div className="mt-3 flex gap-3">
                <button type="button" onClick={() => respond(false)} disabled={busy} className={`rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white disabled:opacity-70 ${ring}`}>{busy ? "Declining…" : "Confirm decline"}</button>
                <button type="button" onClick={() => setDeclining(false)} className={`rounded-lg border border-slate-400 px-5 py-2.5 font-semibold ${ring}`}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={() => respond(true)} disabled={busy} aria-busy={busy} className={`rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-70 ${ring}`}>{busy ? "Accepting…" : "Accept enquiry"}</button>
              <button type="button" onClick={() => setDeclining(true)} className={`rounded-lg border border-slate-400 px-5 py-2.5 font-semibold ${ring}`}>Decline</button>
            </div>
          )}
        </section>
      )}
      {s.status === "declined" && <p role="status" className="rounded-lg bg-slate-100 p-4">You declined this enquiry on {s.respondedAt && formatDate(s.respondedAt)}. Reason: {s.declineReason}</p>}

      {/* Customer details, only after accepting */}
      {(accepted || s.status === "quotation_issued") && (
        <section aria-labelledby="cust-title" className="rounded-2xl bg-white p-5 ring-1 ring-emerald-950/10 sm:p-6">
          <h2 id="cust-title" className="font-display text-xl font-bold text-emerald-950">Customer</h2>
          {v.customer ? (
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div><dt className="text-sm text-slate-600">Name</dt><dd>{v.customer.fullName}</dd></div>
              <div><dt className="text-sm text-slate-600">Email</dt><dd>{v.customer.email}</dd></div>
              <div><dt className="text-sm text-slate-600">Phone</dt><dd>{v.customer.phone ?? "Not recorded"}</dd></div>
            </dl>
          ) : <p className="mt-2 text-slate-700">Contact details were not recorded for this older test enquiry.</p>}
        </section>
      )}

      {/* The assessment */}
      <section aria-labelledby="assess-title" className="rounded-2xl bg-white p-5 ring-1 ring-emerald-950/10 sm:p-6">
        <h2 id="assess-title" className="font-display text-xl font-bold text-emerald-950">Customer assessment</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div><dt className="text-sm text-slate-600">Location</dt><dd>{a.area}, {a.city}, {a.state}</dd></div>
          <div><dt className="text-sm text-slate-600">Property</dt><dd>{PROPERTY_TYPE_LABELS[a.propertyType]}{a.bedrooms ? `, ${BEDROOM_LABELS[a.bedrooms]}` : ""}</dd></div>
          <div><dt className="text-sm text-slate-600">Grid supply</dt><dd>{GRID_SUPPLY_LABELS[a.gridSupply]}</dd></div>
          <div><dt className="text-sm text-slate-600">Backup wanted</dt><dd>{a.backupHours} hours</dd></div>
          <div><dt className="text-sm text-slate-600">Budget</dt><dd>{a.budgetMin !== null || a.budgetMax !== null ? `${a.budgetMin !== null ? formatNaira(a.budgetMin) : "Not set"} to ${a.budgetMax !== null ? formatNaira(a.budgetMax) : "Not set"}` : "Not given"}</dd></div>
          {a.notes && <div className="sm:col-span-2 lg:col-span-3"><dt className="text-sm text-slate-600">Customer notes</dt><dd>{a.notes}</dd></div>}
        </dl>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Appliances</caption>
            <thead><tr className="border-b border-slate-300 text-slate-600"><th scope="col" className="py-2 pr-3 font-medium">Appliance</th><th scope="col" className="py-2 pr-3 font-medium">Qty</th><th scope="col" className="py-2 pr-3 font-medium">Watts</th><th scope="col" className="py-2 pr-3 font-medium">Hours/day</th><th scope="col" className="py-2 pr-3 font-medium">Used</th><th scope="col" className="py-2 font-medium">Essential</th></tr></thead>
            <tbody>{a.items.map((i, k) => <tr key={k} className="border-b border-slate-100"><td className="py-2 pr-3">{i.name}</td><td className="py-2 pr-3">{i.quantity}</td><td className="py-2 pr-3">{i.ratedWatts}</td><td className="py-2 pr-3">{i.hoursPerDay}</td><td className="py-2 pr-3">{PERIOD_LABELS[i.period]}</td><td className="py-2">{i.essential ? "Yes" : "No"}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      {/* Preliminary estimate: kept visually separate from the final quotation */}
      <section aria-labelledby="prelim-title" className="space-y-4">
        <h2 id="prelim-title" className="font-display text-xl font-bold text-emerald-950">Preliminary estimate the customer saw</h2>
        <PreliminaryBanner />
        <div className="max-w-xl"><SystemOptionCard option={option} /></div>
      </section>

      {accepted && <QuotationEditor initialLines={option.lines} onIssue={issue} />}

      {s.status === "quotation_issued" && s.quotation && (
        <section aria-labelledby="final-title" className="rounded-2xl border-2 border-emerald-900 bg-white p-5 sm:p-6">
          <p className="inline-block rounded-full bg-emerald-900 px-3 py-1 text-sm font-semibold text-white">Final quotation · installer-approved</p>
          <h2 id="final-title" className="mt-2 font-display text-2xl font-bold text-emerald-950">{s.quotation.number}</h2>
          <p className="text-slate-700">Issued {formatDate(s.quotation.issuedAt)} · valid until {formatDate(s.quotation.validUntil)}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <caption className="sr-only">Quotation lines</caption>
              <thead><tr className="border-b border-slate-300 text-slate-600"><th scope="col" className="py-2 pr-3 font-medium">Item</th><th scope="col" className="py-2 pr-3 font-medium">Qty</th><th scope="col" className="py-2 pr-3 text-right font-medium">Unit price</th><th scope="col" className="py-2 text-right font-medium">Total</th></tr></thead>
              <tbody>{s.quotation.lines.map((l, k) => <tr key={k} className="border-b border-slate-100"><td className="py-2 pr-3">{l.description}</td><td className="py-2 pr-3">{l.quantity}</td><td className="py-2 pr-3 text-right">{formatNaira(l.unitPrice)}</td><td className="py-2 text-right">{formatNaira(l.quantity * l.unitPrice)}</td></tr>)}</tbody>
            </table>
          </div>
          <dl className="mt-4 ml-auto max-w-xs space-y-1">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(s.quotation.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Discount</dt><dd>-{formatNaira(s.quotation.discount)}</dd></div>
            <div className="flex justify-between"><dt>Tax ({s.quotation.taxPercent}%)</dt><dd>{formatNaira(s.quotation.taxAmount)}</dd></div>
            <div className="flex justify-between border-t border-slate-300 pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatNaira(s.quotation.total)}</dd></div>
          </dl>
          <dl className="mt-5 space-y-2 text-sm">
            <div><dt className="font-semibold">Warranty</dt><dd>{s.quotation.warranty}</dd></div>
            <div><dt className="font-semibold">Installation timeline</dt><dd>{s.quotation.timeline}</dd></div>
            <div><dt className="font-semibold">Payment terms</dt><dd>{s.quotation.paymentTerms}</dd></div>
          </dl>
        </section>
      )}
    </div>
  );
}