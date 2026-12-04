import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import AssessmentCta from "@/components/home/AssessmentCta";
import { APP_NAME } from "@/config/brand";
import { formatNaira } from "@/lib/format";

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";
const primaryBtn = `rounded-lg bg-amber-400 px-6 py-3 font-semibold text-emerald-950 hover:bg-amber-300 ${ring}`;

const steps = [
  { title: "Assess", text: "List the appliances in your home, how many you have and how long you use them each day." },
  { title: "Get a recommendation", text: "We work out a preliminary system size and an estimated quotation from your answers." },
  { title: "Connect with an installer", text: "An installer reviews your assessment, checks the design and prepares a final quotation." },
  { title: "Install", text: "Accept the final quotation, choose how to pay and follow your installation progress." },
];

const benefits = [
  { title: "Transparent estimates", text: "See the assumptions and warnings behind every preliminary recommendation." },
  { title: "Installer review", text: "A solar installer checks your assessment before any final quotation reaches you." },
  { title: "Flexible payment options", text: "Look at instalment plans from the installer or financing from third-party partners." },
  { title: "Project tracking", text: "Follow each stage of your installation from one place." },
];

const faqs = [
  { q: "Is the recommendation final?", a: "No. It is a preliminary estimate based on what you enter. An installer must validate it, and may visit your property, before a final design and quotation are issued." },
  { q: "How is the preliminary quotation worked out?", a: "It uses your assessment and the product prices stored on the platform. It shows an estimated total and a breakdown of the main parts. The final price is set by the installer." },
  { q: "Do I need to know the wattage of my appliances?", a: "No. You can pick common appliances from a list with typical values, and edit them if you know your own." },
  { q: "Who can see my information?", a: "Your details are only shared with the installer reviewing your enquiry, and only with your consent." },
  { q: "Will I be approved for financing?", a: "Not necessarily. Instalment plans are set by the installer. Third-party financing decisions, including approval and terms, are made by the financing provider, not by " + APP_NAME + "." },
  { q: "Am I committed after getting a preliminary quotation?", a: "The preliminary quotation is for information. You decide what to do after you receive the installer's final quotation." },
];

export default function HomePage() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-3">
        Skip to main content
      </a>
      <SiteHeader />

      <main id="main">
        {/* Hero */}
        <section className="bg-emerald-950 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
            <div>
              <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                Find out what solar system your home needs
              </h1>
              <p className="mt-5 max-w-prose text-lg text-emerald-100">
                Tell us what you power at home. Get a preliminary solar recommendation and estimated quotation, then have an installer check it and send you a final quotation.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <AssessmentCta className={primaryBtn} />
                <Link href="/#how-it-works" className={`rounded-lg border border-emerald-300 px-6 py-3 text-center font-semibold text-white hover:bg-emerald-900 ${ring}`}>
                  See how it works
                </Link>
              </div>
            </div>

            {/* The two-stage quotation is the core idea of the product, so the hero shows it. */}
            <div aria-label="How a quotation moves from estimate to final" className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
              <div className="rounded-xl border border-dashed border-amber-500 bg-amber-50 p-4">
                <p className="font-semibold text-amber-900">Preliminary quotation</p>
                <p className="mt-1 text-sm text-slate-700">Created automatically from your assessment. An estimate only.</p>
              </div>
              <div className="my-3 flex justify-center text-emerald-900" aria-hidden="true">
                <svg width="20" height="28" viewBox="0 0 20 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 2v22M3 17l7 7 7-7" /></svg>
              </div>
              <p className="text-center text-sm font-medium text-slate-600">Installer reviews and adjusts</p>
              <div className="mt-3 rounded-xl border-2 border-emerald-900 bg-emerald-50 p-4">
                <p className="font-semibold text-emerald-950">Final quotation</p>
                <p className="mt-1 text-sm text-slate-700">Approved by the installer, with confirmed products, prices, warranty and timeline.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works: a real sequence, so numbered steps are appropriate */}
        <section id="how-it-works" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-emerald-950">How it works</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-900 font-display font-bold text-white" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-4 font-display text-lg font-semibold text-emerald-950">{s.title}</h3>
                <p className="mt-2 text-slate-700">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Benefits */}
        <section id="benefits" className="scroll-mt-20 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl font-bold text-emerald-950">Why use {APP_NAME}</h2>
            <dl className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {benefits.map((b) => (
                <div key={b.title} className="border-l-4 border-amber-400 pl-5">
                  <dt className="font-display text-lg font-semibold text-emerald-950">{b.title}</dt>
                  <dd className="mt-1 text-slate-700">{b.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Financing */}
        <section id="financing" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-emerald-950">Ways to pay</h2>
          <p className="mt-3 max-w-prose text-slate-700">
            After you receive a final quotation, you may see one or both of these options. Availability depends on the installer and on the financing provider.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-950/15 p-6">
              <h3 className="font-display text-xl font-semibold text-emerald-950">Instalments from the installer</h3>
              <p className="mt-2 text-slate-700">The installer sets the deposit, how often you pay, the number of instalments and the total payable.</p>
              {/* Illustration only. Not a real offer. Remove or replace once the installer's policy is confirmed. */}
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                Example of how a plan is laid out (illustration only, not an offer): on a {formatNaira(1000000)} quotation, a plan might state a deposit, then equal payments. Your real plan will show every amount before you agree.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-950/15 p-6">
              <h3 className="font-display text-xl font-semibold text-emerald-950">Third-party financing</h3>
              <p className="mt-2 text-slate-700">Compare providers, check eligibility information and repayment terms, then send an application. {APP_NAME} refers you to the provider.</p>
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {APP_NAME} is not a lender. Approval, terms and payout are decided by the financing provider, and approval is not guaranteed.
              </p>
            </div>
          </div>
        </section>

        {/* Installer recruitment */}
        <section className="bg-emerald-900 text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold">Are you a solar installer?</h2>
              <p className="mt-3 text-emerald-100">
                Register your company and submit your details for review. Once approved, you can receive customer enquiries, review assessments, manage your product prices and issue final quotations.
              </p>
            </div>
            <Link href="/installer/register" className={primaryBtn}>Join as an installer</Link>
          </div>
        </section>

        {/* FAQ: native details/summary is keyboard accessible with no JavaScript */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-emerald-950">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-emerald-950 ${ring}`}>
                  {f.q}
                  <span aria-hidden="true" className="text-2xl leading-none text-amber-600 transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="mt-3 text-slate-700">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:px-6">
            <h2 className="font-display text-3xl font-bold text-emerald-950">Ready to see what your home needs?</h2>
            <AssessmentCta className={`mt-6 bg-emerald-900 text-white hover:bg-emerald-800 rounded-lg px-6 py-3 font-semibold ${ring}`} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
