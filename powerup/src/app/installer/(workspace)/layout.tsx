"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { APP_NAME } from "@/config/brand";
import { getSessionMock, logoutMock, type Session } from "@/services/auth.mock";

// Wraps every page inside the installer workspace. Only installers get in.
// (The folder name "(workspace)" does not appear in the web address.)
export default function InstallerLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null | undefined>(undefined); // undefined = still checking

  useEffect(() => {
    const s = getSessionMock();
    if (!s) { router.replace(`/login?next=${encodeURIComponent(pathname)}`); return; }
    setSession(s);
  }, [router, pathname]);

  if (session === undefined) {
    return <div role="status" className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900 motion-reduce:animate-none" /><span className="sr-only">Loading</span></div>;
  }
  if (session === null || session.role !== "installer") {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center text-slate-900">
        <h1 className="font-display text-2xl font-bold text-emerald-950">This area is for installers</h1>
        <p className="mt-2 text-slate-700">You are signed in as a customer. Log out and sign in with an installer account to continue.</p>
        <Link href="/" className="mt-6 inline-block font-semibold text-emerald-900 underline">Back to the homepage</Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-emerald-950/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <span className="font-display text-lg font-bold text-emerald-950">{APP_NAME} <span className="font-normal text-slate-600">Installer</span></span>
            <nav aria-label="Installer"><Link href="/installer/enquiries" className="font-medium text-emerald-900 hover:underline">Enquiries</Link></nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-slate-700 sm:inline">{session.email}</span>
            <button type="button" onClick={async () => { await logoutMock(); router.push("/"); }} className="rounded-lg border border-emerald-900 px-3 py-1.5 font-semibold text-emerald-900 hover:bg-emerald-50">Log out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}