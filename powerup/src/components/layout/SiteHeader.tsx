"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { APP_NAME, NAV_LINKS } from "@/config/brand";

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

function Logo() {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-lg font-bold text-emerald-950 ${ring}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="14" cy="14" r="6" fill="#F2A81D" />
        <path d="M14 2v4M14 22v4M2 14h4M22 14h4M5.5 5.5l2.8 2.8M19.7 19.7l2.8 2.8M5.5 22.5l2.8-2.8M19.7 8.3l2.8-2.8" stroke="#F2A81D" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {APP_NAME}
    </Link>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`text-slate-700 hover:text-emerald-900 ${ring}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className={`px-3 py-2 font-semibold text-emerald-900 hover:underline ${ring}`}>
            Log in
          </Link>
          <Link href="/register" className={`rounded-lg bg-emerald-900 px-4 py-2 font-semibold text-white hover:bg-emerald-800 ${ring}`}>
            Get started
          </Link>
        </div>

        <button
          type="button"
          className={`rounded-lg p-2 text-emerald-950 md:hidden ${ring}`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-emerald-950/10 bg-white px-4 pb-5 md:hidden">
          <ul className="flex flex-col py-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className={`block py-3 text-slate-800 ${ring}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3">
            <Link href="/login" className="rounded-lg border border-emerald-900 px-4 py-2.5 text-center font-semibold text-emerald-900">Log in</Link>
            <Link href="/register" className="rounded-lg bg-emerald-900 px-4 py-2.5 text-center font-semibold text-white">Get started</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
