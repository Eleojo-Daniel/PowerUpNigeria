"use client";

import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShell from "@/components/layout/AuthShell";
import FormField from "@/components/forms/FormField";
import { DEMO_INSTALLER_EMAIL, loginMock } from "@/services/auth.mock";
import { safeRedirectPath, validateEmail } from "@/lib/validation";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError("");
    const e: typeof errors = {};
    const em = validateEmail(email); if (em) e.email = em;
    if (!password) e.password = "Enter your password.";
    setErrors(e);
    if (e.email) return document.getElementById("email")?.focus();
    if (e.password) return document.getElementById("password")?.focus();

    setSubmitting(true);
    try {
      const session = await loginMock({ email, password });
      // The same login page serves everyone. The role decides where they land.
      router.push(session.role === "installer" ? "/installer/enquiries" : safeRedirectPath(next, "/assessment"));
    } catch {
      setFormError("We could not log you in. Check your details and connection, then try again.");
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Log in" subtitle="Welcome back. Log in to continue your assessment or review your quotations.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-red-800">{formError}</div>}
        <FormField id="email" label="Email address" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <FormField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <button type="submit" disabled={submitting} aria-busy={submitting} className="w-full rounded-lg bg-emerald-900 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500">
          {submitting ? "Logging in…" : "Log in"}
        </button>
        <p className="text-center text-slate-700">
          New here? <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-semibold text-emerald-900 underline">Create an account</Link>
        </p>
      </form>

      {/* PROTOTYPE NOTE: delete this box when real authentication is connected. */}
      <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-slate-800">
        <strong>Prototype only:</strong> any valid email with a password works. Use <code>{DEMO_INSTALLER_EMAIL}</code> to preview the installer area.
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
