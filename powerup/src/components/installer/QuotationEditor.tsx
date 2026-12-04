"use client";

import { useState } from "react";
import FormField from "@/components/forms/FormField";
import { formatNaira } from "@/lib/format";
import { calcTotals } from "@/lib/quotation";
import type { QuotationInput } from "@/services/installer.mock";

type Line = { uid: string; description: string; quantity: string; unitPrice: string };
type Props = { initialLines: { description: string; amount: number }[]; onIssue: (q: QuotationInput) => Promise<void> };

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";
const uid = () => Math.random().toString(36).slice(2, 9);
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export default function QuotationEditor({ initialLines, onIssue }: Props) {
  const [lines, setLines] = useState<Line[]>(() => initialLines.map((l) => ({ uid: uid(), description: l.description, quantity: "1", unitPrice: String(l.amount) })));
  const [f, setF] = useState({ discount: "0", taxPercent: "0", warranty: "", timeline: "", paymentTerms: "", validUntil: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.value }); setConfirming(false); };
  const patch = (id: string, p: Partial<Line>) => { setLines(lines.map((l) => (l.uid === id ? { ...l, ...p } : l))); setConfirming(false); };
  const parsed = lines.map((l) => ({ quantity: num(l.quantity) || 0, unitPrice: num(l.unitPrice) || 0 }));
  const totals = calcTotals(parsed, num(f.discount) || 0, num(f.taxPercent) || 0);
  const today = new Date().toISOString().slice(0, 10);

  function validate() {
    const e: Record<string, string> = {};
    if (lines.length === 0) e["add-line"] = "Add at least one line.";
    for (const l of lines) {
      if (!l.description.trim()) e[`line-${l.uid}-desc`] = "Enter a description.";
      const q = num(l.quantity); if (!Number.isInteger(q) || q < 1) e[`line-${l.uid}-qty`] = "Whole number, 1 or more.";
      const p = num(l.unitPrice); if (!(p >= 0)) e[`line-${l.uid}-price`] = "Enter a price in naira.";
    }
    const d = num(f.discount); if (!(d >= 0) || d > totals.subtotal) e.discount = "Discount cannot be negative or more than the subtotal.";
    const t = num(f.taxPercent); if (!(t >= 0 && t <= 100)) e.taxPercent = "Enter a percentage from 0 to 100.";
    if (!f.warranty.trim()) e.warranty = "Enter the warranty information.";
    if (!f.timeline.trim()) e.timeline = "Enter the installation timeline.";
    if (!f.paymentTerms.trim()) e.paymentTerms = "Enter the payment terms.";
    if (!f.validUntil || f.validUntil < today) e.validUntil = "Choose an expiry date that is today or later.";
    return e;
  }

  function review() {
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    setConfirming(true);
  }

  async function issue() {
    setIssuing(true); setIssueError("");
    try {
      await onIssue({
        lines: lines.map((l) => ({ description: l.description.trim(), quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) })),
        discount: Number(f.discount), taxPercent: Number(f.taxPercent),
        warranty: f.warranty.trim(), timeline: f.timeline.trim(), paymentTerms: f.paymentTerms.trim(), validUntil: f.validUntil,
      });
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : "We could not issue the quotation. Try again.");
      setIssuing(false);
    }
  }

  return (
    <section aria-labelledby="editor-title" className="rounded-2xl border-2 border-emerald-900 bg-white p-5 sm:p-6">
      <h2 id="editor-title" className="font-display text-2xl font-bold text-emerald-950">Prepare the final quotation</h2>
      <p className="mt-1 text-slate-700">Lines start from the preliminary estimate. Change them to match the system you will actually supply. Nothing reaches the customer until you issue it.</p>

      <ul className="mt-5 space-y-4" aria-label="Quotation lines">
        {lines.map((l, i) => (
          <li key={l.uid} className="rounded-xl border border-slate-300 p-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_6rem_10rem]">
              <FormField id={`line-${l.uid}-desc`} label={`Item ${i + 1}`} value={l.description} onChange={(e) => patch(l.uid, { description: e.target.value })} error={errors[`line-${l.uid}-desc`]} />
              <FormField id={`line-${l.uid}-qty`} label="Qty" type="number" min={1} inputMode="numeric" value={l.quantity} onChange={(e) => patch(l.uid, { quantity: e.target.value })} error={errors[`line-${l.uid}-qty`]} />
              <FormField id={`line-${l.uid}-price`} label="Unit price (₦)" type="number" min={0} inputMode="numeric" value={l.unitPrice} onChange={(e) => patch(l.uid, { unitPrice: e.target.value })} error={errors[`line-${l.uid}-price`]} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-slate-700">Line total: <strong>{formatNaira((num(l.quantity) || 0) * (num(l.unitPrice) || 0))}</strong></p>
              <button type="button" onClick={() => { setLines(lines.filter((x) => x.uid !== l.uid)); setConfirming(false); }} className={`text-sm font-semibold text-red-700 underline ${ring}`}>Remove<span className="sr-only"> item {i + 1}</span></button>
            </div>
          </li>
        ))}
      </ul>
      <button id="add-line" type="button" onClick={() => { setLines([...lines, { uid: uid(), description: "", quantity: "1", unitPrice: "" }]); setConfirming(false); }} className={`mt-4 font-semibold text-emerald-900 underline ${ring}`}>+ Add a line</button>
      {errors["add-line"] && <p role="alert" className="mt-2 font-medium text-red-700">{errors["add-line"]}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FormField id="discount" label="Discount (₦)" type="number" min={0} inputMode="numeric" value={f.discount} onChange={set("discount")} error={errors.discount} />
        <FormField id="taxPercent" label="Tax (%)" type="number" min={0} max={100} step="any" hint="Enter the rate that applies to this sale, or 0 if none." value={f.taxPercent} onChange={set("taxPercent")} error={errors.taxPercent} />
      </div>

      <dl className="mt-5 space-y-1 rounded-xl bg-slate-50 p-4">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(totals.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Discount</dt><dd>-{formatNaira(Math.min(num(f.discount) || 0, totals.subtotal))}</dd></div>
        <div className="flex justify-between"><dt>Tax</dt><dd>{formatNaira(totals.taxAmount)}</dd></div>
        <div className="flex justify-between border-t border-slate-300 pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatNaira(totals.total)}</dd></div>
      </dl>

      <div className="mt-6 space-y-4">
        <FormField id="warranty" label="Warranty information" placeholder="Describe the cover for panels, inverter and batteries" value={f.warranty} onChange={set("warranty")} error={errors.warranty} />
        <FormField id="timeline" label="Installation timeline" placeholder="When work can start and how long it takes" value={f.timeline} onChange={set("timeline")} error={errors.timeline} />
        <FormField id="paymentTerms" label="Payment terms" placeholder="Deposit, balance and when each is due" value={f.paymentTerms} onChange={set("paymentTerms")} error={errors.paymentTerms} />
        <FormField id="validUntil" label="Quotation valid until" type="date" min={today} value={f.validUntil} onChange={set("validUntil")} error={errors.validUntil} />
      </div>

      {issueError && <p role="alert" className="mt-5 rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">{issueError}</p>}

      {confirming ? (
        <div role="alert" className="mt-6 rounded-xl border-2 border-amber-500 bg-amber-50 p-4">
          <p className="font-semibold text-slate-900">Issue this final quotation for {formatNaira(totals.total)}?</p>
          <p className="mt-1 text-sm text-slate-800">Once issued, the descriptions and prices are locked and the customer will see it as your approved final quotation.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={issue} disabled={issuing} aria-busy={issuing} className={`rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-70 ${ring}`}>{issuing ? "Issuing…" : "Confirm and issue"}</button>
            <button type="button" onClick={() => setConfirming(false)} disabled={issuing} className={`rounded-lg border border-emerald-900 px-5 py-2.5 font-semibold text-emerald-900 ${ring}`}>Keep editing</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={review} className={`mt-6 rounded-lg bg-emerald-900 px-6 py-3 font-semibold text-white hover:bg-emerald-800 ${ring}`}>Review and issue</button>
      )}
    </section>
  );
}