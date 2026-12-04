import type { EnquiryStatus } from "@/types/installer";

const MAP: Record<EnquiryStatus, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-blue-100 text-blue-900" },
  accepted: { label: "Accepted", cls: "bg-emerald-100 text-emerald-900" },
  declined: { label: "Declined", cls: "bg-slate-200 text-slate-800" },
  quotation_issued: { label: "Final quotation issued", cls: "bg-emerald-900 text-white" },
};

// Always shows a text label, so the status never depends on colour alone.
export default function StatusBadge({ status }: { status: EnquiryStatus }) {
  const s = MAP[status];
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${s.cls}`}>{s.label}</span>;
}