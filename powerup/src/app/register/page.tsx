"use client";

import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShell from "@/components/layout/AuthShell";
import FormField from "@/components/forms/FormField";
import { registerMock } from "@/services/auth.mock";
import { normaliseNigerianPhone, safeRedirectPath, validateEmail, validatePassword, validatePhone } from "@/lib/validation";

type Errors = Partial<Record<"fullName" | "email" | "phone" | "password" | "confirm" | "agree", string>>;
const ORDER = ["fullName", "email", "phone", "password", "confirm", "agree"] as const;

function RegisterForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [v, setV] = useState({ fullName: "", email: "", phone: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  function validate(): Errors {
    const e: Errors = {};
    if (v.fullName.trim().length < 2) e.fullName = "Enter your full name.";
    const em = validateEmail(v.email); if (em) e.email = em;
    const ph = validatePhone(v.phone); if (ph) e.phone = ph;
    const pw = validatePassword(v.password); if (pw) e.password = pw;
    if (!e.password && v.confirm !== v.password) e.confirm = "The passwords do not match.";
    if (!agree) e.agree = "Please accept the Terms and Privacy Policy to continue.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError("");
    const e = validate();
    setErrors(e);
    const first = ORDER.find((k) => e[k]);
    if (first) {
      document.getElementById(first === "agree" ? "agree" : first)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await registerMock({ fullName: v.fullName, email: v.email, phone: normaliseNigerianPhone(v.phone)!, password: v.password });
      router.push(safeRedirectPath(next, "/assessment"));
    } catch {
      setFormError("We could not create your account. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="You need an account to save your assessment and see your results.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">{formError}</div>}
        <FormField id="fullName" label="Full name" autoComplete="name" value={v.fullName} onChange={set("fullName")} error={errors.fullName} />
        <FormField id="email" label="Email address" type="email" autoComplete="email" value={v.email} onChange={set("email")} error={errors.email} />
        <FormField id="phone" label="Phone number" type="tel" autoComplete="tel" inputMode="tel" placeholder="0803 123 4567" hint="Nigerian mobile number." value={v.phone} onChange={set("phone")} error={errors.phone} />
        <FormField id="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." value={v.password} onChange={set("password")} error={errors.password} />
        <FormField id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} error={errors.confirm} />

        <div>
          <label className="flex items-start gap-3">
            <input id="agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={errors.agree ? true : undefined} aria-describedby={errors.agree ? "agree-error" : undefined} className="mt-1 h-5 w-5 accent-emerald-900" />
            <span className="text-slate-800">
              I agree to the <Link href="/terms" target="_blank" className="font-medium text-emerald-900 underline">Terms</Link> and{" "}
              <Link href="/privacy" target="_blank" className="font-medium text-emerald-900 underline">Privacy Policy</Link>.
            </span>
          </label>
          {errors.agree && <p id="agree-error" className="mt-1.5 text-sm font-medium text-red-700">{errors.agree}</p>}
        </div>

        <button type="submit" disabled={submitting} aria-busy={submitting} className="w-full rounded-lg bg-emerald-900 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500">
          {submitting ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-slate-700">
          Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-emerald-900 underline">Log in</Link>
        </p>
        <p className="text-center text-sm text-slate-600">
          Are you an installer? <Link href="/installer/register" className="font-medium text-emerald-900 underline">Register your company</Link>
        </p>
      </form>
    </AuthShell>
  );
}

// useSearchParams must sit inside Suspense in the App Router.
export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>;
}
