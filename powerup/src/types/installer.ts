import type { Assessment } from "./assessment";
import type { VerificationRequest } from "./recommendation";

export type EnquiryStatus = "new" | "accepted" | "declined" | "quotation_issued";

export type FinalQuoteLine = { description: string; quantity: number; unitPrice: number };

export type FinalQuotation = {
  number: string;
  lines: FinalQuoteLine[];
  discount: number;
  taxPercent: number;
  subtotal: number;
  taxAmount: number;
  total: number;
  warranty: string;
  timeline: string;
  paymentTerms: string;
  validUntil: string; // YYYY-MM-DD
  issuedAt: string;
};

export type EnquiryState = { status: EnquiryStatus; declineReason?: string; respondedAt?: string; quotation?: FinalQuotation };
export type Enquiry = { assessment: Assessment; verification: VerificationRequest; state: EnquiryState };