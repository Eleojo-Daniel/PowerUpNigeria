"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { StepAppliances, StepBackup, StepProperty, StepReview } from "@/components/assessment/AssessmentSteps";
import { validators, type Errors } from "@/lib/assessmentValidation";
import { getApplianceCatalogueMock } from "@/services/appliances.mock";
import { clearDraftMock, loadDraftMock, saveDraftMock, submitAssessmentMock } from "@/services/assessment.mock";
import { isLoggedInMock } from "@/services/auth.mock";
import { EMPTY_DRAFT, type ApplianceCatalogueItem, type AssessmentDraft } from "@/types/assessment";

const STEPS = [
  { title: "Your property", intro: "Tell us where the system will be installed." },
  { title: "Your appliances", intro: "Add what you want to power. Include everything you use regularly." },
  { title: "Backup and budget", intro: "How long should it run during an outage, and what can you spend?" },
  { title: "Review", intro: "Check your answers before you continue." },
];
const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

export default function AssessmentPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [confirmClear, setConfirmClear] = useState(false);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<AssessmentDraft>(EMPTY_DRAFT);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [catalogue, setCatalogue] = useState<{ status: "loading" | "error" | "ready"; items: ApplianceCatalogueItem[] }>({ status: "loading", items: [] });
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Only logged-in users can use the assessment.
  useEffect(() => {
    if (!isLoggedInMock()) { router.replace("/login?next=/assessment"); return; }
    setDraft(loadDraftMock());
    setReady(true);
  }, [router]);

  const loadCatalogue = useCallback(() => {
    setCatalogue({ status: "loading", items: [] });
    getApplianceCatalogueMock()
      .then((items) => setCatalogue({ status: "ready", items }))
      .catch(() => setCatalogue({ status: "error", items: [] }));
  }, []);
  useEffect(() => { if (ready) loadCatalogue(); }, [ready, loadCatalogue]);

  // Save progress in this browser so a refresh does not lose answers.
  useEffect(() => { if (ready) saveDraftMock(draft); }, [draft, ready]);

  // Move keyboard and screen-reader focus to the new step heading.
  useEffect(() => { headingRef.current?.focus(); }, [step]);

  // Coming back with the browser Back button must never leave the button stuck on "Submitting...".
  useEffect(() => { if (pathname === "/assessment") setSubmitting(false); }, [pathname]);

  function startOver() {
    if (!confirmClear) { setConfirmClear(true); return; }
    clearDraftMock(); setDraft(EMPTY_DRAFT); setErrors({}); setStep(0); setConfirmClear(false);
  }

  const update = (patch: Partial<AssessmentDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    if (Object.keys(errors).length) setErrors({}); // clear old messages once the user edits
  };

  function next() {
    const e = validators[step](draft);
    setErrors(e);
    const firstId = Object.keys(e)[0];
    if (firstId) { document.getElementById(firstId)?.focus(); return; }
    setStep((s) => s + 1);
  }

  async function submit() {
    setSubmitError("");
    setSubmitting(true);
    try {
      const a = await submitAssessmentMock(draft);
      router.push(`/assessment/${a.id}/results`);
    } catch {
      setSubmitError("We could not submit your assessment. Check your connection and try again. Your answers are saved.");
      setSubmitting(false);
    }
  }

  if (!ready) {
    return <div role="status" className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900 motion-reduce:animate-none" /><span className="sr-only">Loading</span></div>;
  }

  const last = step === STEPS.length - 1;

  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50 px-4 py-10 text-slate-900">
        <div className="mx-auto max-w-2xl">
          <p className="text-sm font-medium text-slate-600">Step {step + 1} of {STEPS.length}</p>
          <ol className="mt-2 flex gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.title} aria-current={i === step ? "step" : undefined} className={`h-2 flex-1 rounded-full ${i <= step ? "bg-emerald-900" : "bg-slate-300"}`}><span className="sr-only">{s.title}{i < step ? " (done)" : ""}</span></li>
            ))}
          </ol>

          <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/10 sm:p-8">
            <h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold text-emerald-950 outline-none">{STEPS[step].title}</h1>
            <p className="mt-1 text-slate-700">{STEPS[step].intro}</p>

            <div className="mt-6">
              {step === 0 && <StepProperty draft={draft} update={update} errors={errors} />}
              {step === 1 && <StepAppliances draft={draft} update={update} errors={errors} catalogue={{ ...catalogue, retry: loadCatalogue }} />}
              {step === 2 && <StepBackup draft={draft} update={update} errors={errors} />}
              {step === 3 && <StepReview draft={draft} goTo={setStep} />}
            </div>

            {submitError && <div role="alert" className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">{submitError}</div>}

            <div className="mt-8 flex items-center justify-between gap-3">
              {step > 0 ? (
                <button type="button" onClick={() => { setErrors({}); setStep(step - 1); }} disabled={submitting} className={`rounded-lg border border-emerald-900 px-5 py-2.5 font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50 ${ring}`}>Back</button>
              ) : <span />}
              {last ? (
                <button type="button" onClick={submit} disabled={submitting} aria-busy={submitting} className={`rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 ${ring}`}>{submitting ? "Submitting…" : "Get preliminary recommendation"}</button>
              ) : (
                <button type="button" onClick={next} className={`rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 ${ring}`}>Continue</button>
              )}
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-slate-600">Your answers are saved on this device as you go.</p>
          <p className="mt-2 text-center"><button type="button" onClick={startOver} className="text-sm text-slate-700 underline">{confirmClear ? "Click again to clear all answers" : "Clear my answers and start over"}</button></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}