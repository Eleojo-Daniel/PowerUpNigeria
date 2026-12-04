import Link from "next/link";
import { APP_NAME, SOCIAL_LINKS, TAGLINE } from "@/config/brand";

const links = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-emerald-950 text-emerald-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:justify-between">
        <div>
          <p className="font-display text-lg font-bold">{APP_NAME}</p>
          <p className="mt-1 text-emerald-200">{TAGLINE}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {SOCIAL_LINKS.length > 0 && (
          <ul className="flex gap-5" aria-label="Social media">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-sm text-emerald-200">
        © {new Date().getFullYear()} {APP_NAME}. Estimates on this site are preliminary until an installer approves them.
      </p>
    </footer>
  );
}
