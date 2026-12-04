"use client";

import { useState } from "react";
import FormField from "@/components/forms/FormField";
import SelectField from "@/components/forms/SelectField";
import { formatNaira } from "@/lib/format";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import type { Errors } from "@/lib/assessmentValidation";
import {
  BEDROOM_LABELS, GRID_SUPPLY_LABELS, PERIOD_LABELS, PROPERTY_TYPE_LABELS,
  type ApplianceCatalogueItem, type ApplianceDraft, type AssessmentDraft, type UsagePeriod,
} from "@/types/assessment";

type StepProps = { draft: AssessmentDraft; update: (patch: Partial<AssessmentDraft>) => void; errors: Errors };
const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

/* ---------- Step 1: Property ---------- */
export function StepProperty({ draft, update, errors }: StepProps) {
  return (
    <div className="space-y-5">
      <SelectField id="state" label="State" value={draft.state} onChange={(e) => update({ state: e.target.value })} placeholder="Choose a state" options={NIGERIAN_STATES.map((s) => ({ value: s, label: s }))} error={errors.state} />
      <FormField id="city" label="City or town" value={draft.city} onChange={(e) => update({ city: e.target.value })} error={errors.city} autoComplete="address-level2" />
      <FormField id="area" label="Area or neighbourhood" hint="For example: Lekki Phase 1, Wuse 2, GRA." value={draft.area} onChange={(e) => update({ area: e.target.value })} error={errors.area} />
      <SelectField id="propertyType" label="Property type" value={draft.propertyType} onChange={(e) => update({ propertyType: e.target.value as AssessmentDraft["propertyType"] })} placeholder="Choose property type" options={toOptions(PROPERTY_TYPE_LABELS)} error={errors.propertyType} />
      <SelectField id="bedrooms" label="Number of bedrooms" value={draft.bedrooms} onChange={(e) => update({ bedrooms: e.target.value as AssessmentDraft["bedrooms"] })} placeholder="Choose number of bedrooms" options={toOptions(BEDROOM_LABELS)} error={errors.bedrooms} />
      <SelectField id="gridSupply" label="How much electricity do you get from the grid?" value={draft.gridSupply} onChange={(e) => update({ gridSupply: e.target.value as AssessmentDraft["gridSupply"] })} placeholder="Choose one" options={toOptions(GRID_SUPPLY_LABELS)} error={errors.gridSupply} />
    </div>
  );
}

/* ---------- Step 2: Appliances ---------- */
type CatalogueState = { status: "loading" | "error" | "ready"; items: ApplianceCatalogueItem[]; retry: () => void };

export function StepAppliances({ draft, update, errors, catalogue }: StepProps & { catalogue: CatalogueState }) {
  const [pick, setPick] = useState("");

  const newUid = () => Math.random().toString(36).slice(2, 9);
  const addItem = (item: ApplianceDraft) => update({ items: [...draft.items, item] });

  function addFromCatalogue() {
    const c = catalogue.items.find((x) => x.id === pick);
    if (!c) return;
    addItem({ uid: newUid(), catalogueId: c.id, name: c.name, quantity: "1", ratedWatts: String(c.defaultWatts), surgeWatts: c.defaultSurgeWatts, hoursPerDay: String(c.defaultHours), period: "both", essential: true });
    setPick("");
  }
  const addCustom = () => addItem({ uid: newUid(), name: "", quantity: "1", ratedWatts: "", hoursPerDay: "", period: "both", essential: true });
  const patchItem = (uid: string, patch: Partial<ApplianceDraft>) => update({ items: draft.items.map((i) => (i.uid === uid ? { ...i, ...patch } : i)) });
  const removeItem = (uid: string) => update({ items: draft.items.filter((i) => i.uid !== uid) });

  return (
    <div>
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-slate-800">
        <strong>Example values:</strong> wattages and hours filled in from the list are typical examples. Check them against your appliance labels and change them if you know the real figures.
      </p>

      <div className="mt-5">
        {catalogue.status === "loading" && <p role="status">Loading appliance list…</p>}
        {catalogue.status === "error" && (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">
            We could not load the appliance list.{" "}
            <button type="button" onClick={catalogue.retry} className="font-semibold underline">Try again</button>
            <span className="block text-sm">You can still add your appliances manually below.</span>
          </div>
        )}
        {catalogue.status === "ready" && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="add-appliance" className="block font-medium text-slate-900">Add an appliance from the list</label>
              <select id="add-appliance" value={pick} onChange={(e) => setPick(e.target.value)} aria-describedby={errors["add-appliance"] ? "add-appliance-error" : undefined} className={`mt-1.5 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-slate-900 ${ring}`}>
                <option value="">Choose an appliance</option>
                {[...new Set(catalogue.items.map((c) => c.category))].map((cat) => (
                  <optgroup key={cat} label={cat}>
                    {catalogue.items.filter((c) => c.category === cat).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            <button type="button" onClick={addFromCatalogue} disabled={!pick} className={`rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 ${ring}`}>Add</button>
          </div>
        )}
        <button type="button" onClick={addCustom} className={`mt-3 font-semibold text-emerald-900 underline ${ring}`}>My appliance is not listed: add it manually</button>
        {errors["add-appliance"] && <p id="add-appliance-error" role="alert" className="mt-2 font-medium text-red-700">{errors["add-appliance"]}</p>}
      </div>

      {draft.items.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-slate-400 p-6 text-center text-slate-700">No appliances added yet. Start with the biggest users of power in your home, like air conditioners, the fridge and the freezer.</p>
      ) : (
        <ul className="mt-6 space-y-4" aria-label="Your appliances">
          {draft.items.map((i) => {
            const p = `item-${i.uid}`;
            return (
              <li key={i.uid} className="rounded-xl border border-slate-300 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1"><FormField id={`${p}-name`} label="Appliance name" value={i.name} onChange={(e) => patchItem(i.uid, { name: e.target.value })} error={errors[`${p}-name`]} /></div>
                  <button type="button" onClick={() => removeItem(i.uid)} aria-label={`Remove ${i.name || "appliance"}`} className={`mt-8 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 ${ring}`}>Remove</button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <FormField id={`${p}-quantity`} label="How many?" type="number" min={1} max={99} inputMode="numeric" value={i.quantity} onChange={(e) => patchItem(i.uid, { quantity: e.target.value })} error={errors[`${p}-quantity`]} />
                  <FormField id={`${p}-watts`} label="Power (watts)" type="number" min={1} inputMode="numeric" value={i.ratedWatts} onChange={(e) => patchItem(i.uid, { ratedWatts: e.target.value })} error={errors[`${p}-watts`]} />
                  <FormField id={`${p}-hours`} label="Hours used per day" type="number" min={0.25} max={24} step="any" inputMode="decimal" value={i.hoursPerDay} onChange={(e) => patchItem(i.uid, { hoursPerDay: e.target.value })} error={errors[`${p}-hours`]} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:items-end">
                  <SelectField id={`${p}-period`} label="When is it used?" value={i.period} onChange={(e) => patchItem(i.uid, { period: e.target.value as UsagePeriod })} options={toOptions(PERIOD_LABELS)} />
                  <label className="flex items-center gap-3 pb-2.5">
                    <input type="checkbox" checked={i.essential} onChange={(e) => patchItem(i.uid, { essential: e.target.checked })} className="h-5 w-5 accent-emerald-900" />
                    <span>Essential (must stay on during an outage)</span>
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Step 3: Backup and budget ---------- */
export function StepBackup({ draft, update, errors }: StepProps) {
  return (
    <div className="space-y-5">
      <FormField id="backupHours" label="How many hours of backup do you want?" type="number" min={1} max={48} inputMode="numeric" hint="How long essential appliances should run when there is no grid power." value={draft.backupHours} onChange={(e) => update({ backupHours: e.target.value })} error={errors.backupHours} />
      <fieldset>
        <legend className="font-medium text-slate-900">Your budget (optional)</legend>
        <p className="mt-0.5 text-sm text-slate-600">In naira. Leave blank if you are not sure yet.</p>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <FormField id="budgetMin" label="Lowest (₦)" type="number" min={0} inputMode="numeric" value={draft.budgetMin} onChange={(e) => update({ budgetMin: e.target.value })} error={errors.budgetMin} />
          <FormField id="budgetMax" label="Highest (₦)" type="number" min={0} inputMode="numeric" value={draft.budgetMax} onChange={(e) => update({ budgetMax: e.target.value })} error={errors.budgetMax} />
        </div>
      </fieldset>
      <div>
        <label htmlFor="notes" className="block font-medium text-slate-900">Anything else the installer should know? (optional)</label>
        <textarea id="notes" rows={3} maxLength={500} value={draft.notes} onChange={(e) => update({ notes: e.target.value })} className={`mt-1.5 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-slate-900 ${ring}`} />
      </div>
    </div>
  );
}

/* ---------- Step 4: Review ---------- */
export function StepReview({ draft, goTo }: { draft: AssessmentDraft; goTo: (step: number) => void }) {
  const editBtn = (step: number, label: string) => (
    <button type="button" onClick={() => goTo(step)} className={`text-sm font-semibold text-emerald-900 underline ${ring}`}>{label}</button>
  );
  const budget = draft.budgetMin || draft.budgetMax
    ? `${draft.budgetMin ? formatNaira(Number(draft.budgetMin)) : "Not set"} to ${draft.budgetMax ? formatNaira(Number(draft.budgetMax)) : "Not set"}`
    : "Not provided";

  return (
    <div className="space-y-8">
      <section aria-labelledby="rv-property">
        <div className="flex items-center justify-between"><h3 id="rv-property" className="font-display text-lg font-semibold text-emerald-950">Property</h3>{editBtn(0, "Edit property")}</div>
        <dl className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-600">Location</dt><dd>{draft.area}, {draft.city}, {draft.state}</dd></div>
          <div><dt className="text-sm text-slate-600">Property type</dt><dd>{draft.propertyType && PROPERTY_TYPE_LABELS[draft.propertyType]}{draft.bedrooms && `, ${BEDROOM_LABELS[draft.bedrooms]}`}</dd></div>
          <div><dt className="text-sm text-slate-600">Grid supply</dt><dd>{draft.gridSupply && GRID_SUPPLY_LABELS[draft.gridSupply]}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="rv-appliances">
        <div className="flex items-center justify-between"><h3 id="rv-appliances" className="font-display text-lg font-semibold text-emerald-950">Appliances ({draft.items.length})</h3>{editBtn(1, "Edit appliances")}</div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead><tr className="border-b border-slate-300 text-slate-600"><th className="py-2 pr-3 font-medium">Appliance</th><th className="py-2 pr-3 font-medium">Qty</th><th className="py-2 pr-3 font-medium">Watts</th><th className="py-2 pr-3 font-medium">Hours/day</th><th className="py-2 pr-3 font-medium">Used</th><th className="py-2 font-medium">Essential</th></tr></thead>
            <tbody>
              {draft.items.map((i) => (
                <tr key={i.uid} className="border-b border-slate-200">
                  <td className="py-2 pr-3">{i.name}</td><td className="py-2 pr-3">{i.quantity}</td><td className="py-2 pr-3">{i.ratedWatts}</td><td className="py-2 pr-3">{i.hoursPerDay}</td><td className="py-2 pr-3">{PERIOD_LABELS[i.period]}</td><td className="py-2">{i.essential ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="rv-backup">
        <div className="flex items-center justify-between"><h3 id="rv-backup" className="font-display text-lg font-semibold text-emerald-950">Backup and budget</h3>{editBtn(2, "Edit backup and budget")}</div>
        <dl className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-600">Backup wanted</dt><dd>{draft.backupHours} hours</dd></div>
          <div><dt className="text-sm text-slate-600">Budget</dt><dd>{budget}</dd></div>
          {draft.notes && <div className="sm:col-span-2"><dt className="text-sm text-slate-600">Notes</dt><dd>{draft.notes}</dd></div>}
        </dl>
      </section>

      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        Next you will see a <strong>preliminary</strong> recommendation and estimated quotation. An installer must check them before any final quotation is issued.
      </p>
    </div>
  );
}