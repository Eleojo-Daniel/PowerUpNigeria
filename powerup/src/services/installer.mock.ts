// MOCK INSTALLER SERVICE. Reads enquiries saved in THIS browser by the customer pages.
// The backend replaces these functions. There, every query must check that the enquiry
// is assigned to the signed-in installer's company. Hiding records in the page is not enough.
import { calcTotals } from "@/lib/quotation";
import { getAssessmentMock } from "./assessment.mock";
import { getVerificationMock } from "./recommendation.mock";
import type { Enquiry, EnquiryState, FinalQuotation } from "@/types/installer";

const PREFIX = "powerup_mock_verification_";
const SKEY = (id: string) => `powerup_mock_installer_enquiry_${id}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function readState(id: string): EnquiryState {
  try { const raw = window.localStorage.getItem(SKEY(id)); return raw ? JSON.parse(raw) : { status: "new" }; } catch { return { status: "new" }; }
}
const writeState = (id: string, s: EnquiryState) => window.localStorage.setItem(SKEY(id), JSON.stringify(s));

function build(id: string): Enquiry | null {
  const assessment = getAssessmentMock(id);
  const verification = getVerificationMock(id);
  return assessment && verification ? { assessment, verification, state: readState(id) } : null;
}

export async function listEnquiriesMock(): Promise<Enquiry[]> {
  await wait(500);
  const out: Enquiry[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k?.startsWith(PREFIX)) { const e = build(k.slice(PREFIX.length)); if (e) out.push(e); }
  }
  return out.sort((a, b) => b.verification.requestedAt.localeCompare(a.verification.requestedAt));
}

export async function getEnquiryMock(id: string): Promise<Enquiry | null> {
  await wait(300);
  return build(id);
}

export async function respondToEnquiryMock(id: string, r: { accept: true } | { accept: false; reason: string }) {
  await wait(500);
  const cur = readState(id);
  if (cur.status !== "new") throw new Error("This enquiry has already been answered.");
  writeState(id, r.accept ? { status: "accepted", respondedAt: new Date().toISOString() } : { status: "declined", declineReason: r.reason, respondedAt: new Date().toISOString() });
}

export type QuotationInput = Pick<FinalQuotation, "lines" | "discount" | "taxPercent" | "warranty" | "timeline" | "paymentTerms" | "validUntil">;

export async function issueFinalQuotationMock(id: string, input: QuotationInput): Promise<FinalQuotation> {
  await wait(800);
  const cur = readState(id);
  if (cur.status !== "accepted") throw new Error("Accept the enquiry before issuing a quotation.");
  if (input.lines.length === 0) throw new Error("A quotation needs at least one line.");
  const t = calcTotals(input.lines, input.discount, input.taxPercent);
  const quotation: FinalQuotation = {
    ...input,
    number: `PUN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    subtotal: t.subtotal, taxAmount: t.taxAmount, total: t.total, issuedAt: new Date().toISOString(),
  };
  writeState(id, { ...cur, status: "quotation_issued", quotation });
  return quotation;
}

// For the customer's quotation page (built later).
export function getFinalQuotationMock(id: string): FinalQuotation | null {
  return readState(id).quotation ?? null;
}