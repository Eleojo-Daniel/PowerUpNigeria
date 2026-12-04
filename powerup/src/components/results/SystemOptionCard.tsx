import { formatKw, formatKwh, formatNaira } from "@/lib/format";
import type { SystemOption } from "@/types/recommendation";

const list = (xs: SystemOption["covered"]) => xs.map((c) => `${c.name}${c.quantity > 1 ? ` ×${c.quantity}` : ""}`);

export default function SystemOptionCard({ option, tag }: { option: SystemOption; tag?: string }) {
  const id = `opt-${option.id}`;
  return (
    <section aria-labelledby={`${id}-title`} className="rounded-2xl border border-emerald-950/15 bg-white p-5 sm:p-6">
      {tag && <p className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-sm font-semibold text-emerald-900">{tag}</p>}
      <h2 id={`${id}-title`} className="mt-2 font-display text-xl font-bold text-emerald-950">{option.title}</h2>
      <p className="mt-1 font-display text-3xl font-bold text-emerald-950">{formatNaira(option.totalNgn)}</p>
      <p className="text-sm text-slate-600">Estimated total (example figure)</p>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div><dt className="text-slate-600">Inverter</dt><dd className="font-semibold">{formatKw(option.inverterW)}</dd></div>
        <div><dt className="text-slate-600">Battery</dt><dd className="font-semibold">{formatKwh(option.batteryWh)}</dd></div>
        <div><dt className="text-slate-600">Solar panels</dt><dd className="font-semibold">{formatKw(option.pvW)}</dd></div>
      </dl>

      {option.customDesignNeeded && <p role="note" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">Your needs are larger than our example packages. This is a starting point, and an installer would design and price a custom system.</p>}

      <h3 className="mt-5 font-semibold text-emerald-950">Appliances covered</h3>
      <ul className="mt-1 list-disc pl-5 text-slate-800">{list(option.covered).map((t) => <li key={t}>{t}</li>)}</ul>

      {option.notCovered.length > 0 && (
        <>
          <h3 className="mt-4 font-semibold text-emerald-950">Not covered by this option</h3>
          <ul className="mt-1 list-disc pl-5 text-slate-800">{list(option.notCovered).map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      )}

      <p className="mt-4 text-slate-800">
        <span className="font-semibold">Estimated backup:</span> roughly {option.backupHours[0]} to {option.backupHours[1]} hours for the covered appliances.
      </p>

      <h3 className="mt-5 font-semibold text-emerald-950">Estimated breakdown</h3>
      <div className="mt-1 overflow-x-auto">
        <table className="w-full min-w-[18rem] text-left text-sm">
          <tbody>
            {option.lines.map((l) => (
              <tr key={l.description} className="border-b border-slate-200"><th scope="row" className="py-2 pr-3 font-normal">{l.description}</th><td className="py-2 text-right">{formatNaira(l.amount)}</td></tr>
            ))}
            <tr><th scope="row" className="py-2 pr-3">Total</th><td className="py-2 text-right font-semibold">{formatNaira(option.totalNgn)}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}