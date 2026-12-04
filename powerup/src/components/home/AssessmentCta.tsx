"use client";

import Link from "next/link";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { isLoggedInMock } from "@/services/auth.mock";

type Props = { label?: string; className?: string };

// Logged-in users go straight to the assessment.
// Everyone else sees a short dialog asking them to register or log in first.
export default function AssessmentCta({
  label = "Start energy assessment",
  className = "",
}: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  function handleClick() {
    if (isLoggedInMock()) router.push("/assessment");
    else dialogRef.current?.showModal();
  }

  const ring =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

  return (
    <>
      <button type="button" onClick={handleClick} className={className}>
        {label}
      </button>

      {/* Native <dialog> traps focus and closes on Escape by default. */}
      <dialog
        ref={dialogRef}
        aria-labelledby="cta-dialog-title"
        className="m-auto w-[min(92vw,26rem)] rounded-2xl p-0 shadow-xl backdrop:bg-black/50"
      >
        <div className="p-6">
          <h2 id="cta-dialog-title" className="font-display text-xl font-semibold text-emerald-950">
            Save your assessment
          </h2>
          <p className="mt-2 text-slate-700">
            Create an account or log in so we can keep your appliance list and
            show your results when you come back.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/register?next=/assessment" className={`rounded-lg bg-emerald-900 px-4 py-2.5 text-center font-semibold text-white hover:bg-emerald-800 ${ring}`}>
              Create account
            </Link>
            <Link href="/login?next=/assessment" className={`rounded-lg border border-emerald-900 px-4 py-2.5 text-center font-semibold text-emerald-900 hover:bg-emerald-50 ${ring}`}>
              Log in
            </Link>
          </div>
          <button type="button" onClick={() => dialogRef.current?.close()} className="mt-4 text-sm text-slate-600 underline hover:text-slate-900">
            Not now
          </button>
        </div>
      </dialog>
    </>
  );
}
