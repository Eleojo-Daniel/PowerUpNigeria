import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

// Page frame shared by the register and login pages.
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50 px-4 py-12 text-slate-900">
        <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-sm ring-1 ring-emerald-950/10 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-emerald-950">{title}</h1>
          <p className="mt-2 text-slate-700">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
