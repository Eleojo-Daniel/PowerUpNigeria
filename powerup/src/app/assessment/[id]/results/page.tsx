"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import PreliminaryBanner from "@/components/status/PreliminaryBanner";
import SystemOptionCard from "@/components/results/SystemOptionCard";
import { formatNaira } from "@/lib/format";
import { clearDraftMock, getAssessmentMock } from "@/services/assessment.mock";
import { isLoggedInMock } from "@/services/auth.mock";
import { getRecommendationMock, getVerificationMock, requestVerificationMock } from "@/services/recommendation.mock";
import { BEDROOM_LABELS, GRID_SUPPLY_LABELS, type Assessment } from "@/types/assessment";
import type { Recommendation, VerificationRequest } from "@/types/recommendation";

const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";
const Spinner = ({ label }: { label: string }) => (
  <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900 motion-reduce:animate-none" />
    <p>{label}</p>
  </div>
);

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [state, setState] = useState<"checking" | "missing" | "loading" | "error" | "ready">("checking");
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [verification, setVerification] = useState<VerificationRequest | null>(null);
  const [choice, setChoice] = useState<"full" | "budget">("budget");
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const load = useCallback(async (a: Assessment) => {
    setState("loading");
    try {
      setRec(await getRecommendationMock(a));
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    if (!isLoggedInMock()) { router.replace(`/login?next=/assessment/${id}/results`); return; }
    const a = getAssessmentMock(id);
    if (!a) { setState("missing"); return; }
    setAssessment(a);
    setVerification(getVerificationMock(id));
    load(a);
  }, [id, router, load]);

  async function sendRequest() {
    setSendError("");
    if (!consent) { setConsentError("Tick the box to allow us to share your details with the installer."); document.getElementById("consent")?.focus(); return; }
    setConsentError("");
    setSending(true);
    try {
      setVerification(await requestVerificationMock({ assessmentId: id, optionId: rec?.budget ? choice : "full", consentGiven: consent }));
    } catch {
      setSendError("We could not send your request. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  let body;
  if (state === "checking" || state === "loading") body = <Spinner label={state === "loading" ? "Preparing your preliminary recommendation…" : "Loading…"} />;
  else if (state === "missing") body = (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-display text-2xl font-bold text-emerald-950">We could not find this assessment</h1>
      <p className="mt-2 text-slate-700">It may have been completed on a different device or browser.</p>
      <Link href="/assessment" className={`mt-6 inline-block rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white ${ring}`}>Start a new assessment</Link>
    </div>
  );
  else if (state === "error") body = (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-display text-2xl font-bold text-emerald-950">We could not prepare your recommendation</h1>
      <p className="mt-2 text-slate-700">Check your connection and try again. Your assessment is saved.</p>
      <button type="button" onClick={() => assessment && load(assessment)} className={`mt-6 rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white ${ring}`}>Try again</button>
    </div>
  );
  else if (rec && assessment) {
    const two = rec.budgetStatus === "below_full" && rec.budget;
    body = (
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="font-display text-3xl font-bold text-emerald-950">Your preliminary recommendation</h1>
          <p className="mt-2 text-slate-700">
            {assessment.area}, {assessment.city}, {assessment.state} · {assessment.bedrooms ? BEDROOM_LABELS[assessment.bedrooms] + " · " : ""}{assessment.items.length} appliances · {assessment.backupHours} hours backup wanted · Grid: {GRID_SUPPLY_LABELS[assessment.gridSupply]}
          </p>
        </header>
        <PreliminaryBanner />

        {/* What the budget means for this system */}
        {rec.budgetStatus === "covers_full" && <p role="status" className="rounded-lg bg-emerald-50 p-4">Your budget of up to {formatNaira(rec.budgetMax!)} is above the estimated cost of the full system below.</p>}
        {rec.budgetStatus === "below_full" && <p role="status" className="rounded-lg bg-amber-50 p-4">Your budget of up to {formatNaira(rec.budgetMax!)} is lower than the estimated {formatNaira(rec.full.totalNgn)} for everything on your list. We show a smaller system that fits your budget, and what it leaves out, next to the full system.</p>}
        {rec.budgetStatus === "below_minimum" && <p role="alert" className="rounded-lg bg-amber-50 p-4">Your budget of up to {formatNaira(rec.budgetMax!)} is lower than the smallest example package that could run your priority appliances, which starts around {formatNaira(rec.smallestPackageNgn)}. The full system is shown below. You could also reduce your appliance list or raise your budget.</p>}

        <div className={two ? "grid gap-6 lg:grid-cols-2" : "mx-auto max-w-xl"}>
          {two && rec.budget && <SystemOptionCard option={rec.budget} tag="Fits your budget" />}
          <SystemOptionCard option={rec.full} tag={two ? "Covers everything" : "Recommended"} />
        </div>

        <section className="grid gap-6 md:grid-cols-2" aria-label="Assumptions and warnings">
          <div><h2 className="font-display text-lg font-semibold text-emerald-950">Assumptions</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">{rec.assumptions.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div><h2 className="font-display text-lg font-semibold text-emerald-950">Warnings</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">{rec.warnings.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </section>
        <p className="text-sm text-slate-600">Calculation version {rec.algorithmVersion} (prototype).</p>

        {/* Installer verification request */}
        <section aria-labelledby="verify-title" className="rounded-2xl bg-emerald-950 p-6 text-white sm:p-8">
          {verification ? (
            <div role="status">
              <h2 id="verify-title" className="font-display text-2xl font-bold">Request sent</h2>
              <p className="mt-2 text-emerald-100">Status: <strong>Waiting for installer review</strong>. The installer will check your assessment and, if needed, ask for more information or arrange a site visit. You will receive a final quotation once it is approved.</p>
            </div>
          ) : (
            <>
              <h2 id="verify-title" className="font-display text-2xl font-bold">Have an installer check this</h2>
              <p className="mt-2 max-w-prose text-emerald-100">An installer will review your assessment, adjust the design and prices, and send you a final quotation. Sending this request does not commit you to buy anything.</p>
              {two && (
                <fieldset className="mt-5">
                  <legend className="font-semibold">Which system should the installer review first?</legend>
                  {([["budget", "The system that fits my budget"], ["full", "The full system"]] as const).map(([v, label]) => (
                    <label key={v} className="mt-2 flex items-center gap-3"><input type="radio" name="option" value={v} checked={choice === v} onChange={() => setChoice(v)} className="h-5 w-5 accent-amber-400" />{label}</label>
                  ))}
                </fieldset>
              )}
              <label className="mt-5 flex items-start gap-3">
                <input id="consent" type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setConsentError(""); }} aria-invalid={consentError ? true : undefined} aria-describedby={consentError ? "consent-error" : undefined} className="mt-1 h-5 w-5 accent-amber-400" />
                <span>I agree that PowerUpNigeria may share my assessment and contact details with the installer reviewing my enquiry.</span>
              </label>
              {consentError && <p id="consent-error" role="alert" className="mt-2 rounded bg-white px-3 py-2 font-medium text-red-700">{consentError}</p>}
              {sendError && <p role="alert" className="mt-4 rounded bg-white px-3 py-2 font-medium text-red-700">{sendError}</p>}
              <button type="button" onClick={sendRequest} disabled={sending} aria-busy={sending} className={`mt-6 rounded-lg bg-amber-400 px-6 py-3 font-semibold text-emerald-950 hover:bg-amber-300 disabled:opacity-70 ${ring}`}>{sending ? "Sending…" : "Request installer verification"}</button>
            </>
          )}
        </section>
        <div className="flex flex-col items-center gap-2 text-center">
          {verification
            ? <p className="text-sm text-slate-700">Your request has been sent, so these answers are locked while the installer reviews them.</p>
            : <Link href="/assessment" className="font-semibold text-emerald-900 underline">Edit my answers</Link>}
          <Link href="/assessment" onClick={clearDraftMock} className="text-sm text-slate-700 underline">Start a new assessment</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50 px-4 py-10 text-slate-900 sm:px-6">{body}</main>
      <SiteFooter />
    </>
  );
}