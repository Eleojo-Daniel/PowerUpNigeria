// MOCK RECOMMENDATION SERVICE.
// Every number here is an EXAMPLE used to build the screens. It is NOT engineering advice and the
// package sizes and prices are NOT real. The real calculation will live in the backend and use rules
// checked by a qualified installer. The pages only display what this service returns, so replacing
// these functions with API calls should not require page changes.
import { getSessionMock } from "@/services/auth.mock";
import type { Assessment } from "@/types/assessment";
import type { Coverage, QuoteLine, Recommendation, SystemOption, VerificationRequest } from "@/types/recommendation";

const SUN_HOURS = 4;          // MOCK assumption
const USABLE_BATTERY = 0.8;   // MOCK assumption
const SIMULTANEOUS = 0.7;     // MOCK assumption: share of connected load running at once

const TIERS = [
  { name: "Example package A", inverterW: 1500, batteryWh: 2400, pvW: 1500, price: 2_200_000 },
  { name: "Example package B", inverterW: 3000, batteryWh: 5000, pvW: 3000, price: 4_500_000 },
  { name: "Example package C", inverterW: 5000, batteryWh: 10000, pvW: 5000, price: 8_500_000 },
  { name: "Example package D", inverterW: 8000, batteryWh: 15000, pvW: 8000, price: 14_000_000 },
];
type Tier = (typeof TIERS)[number];

// MOCK split of a package price into quotation lines.
const SHARES: [string, number][] = [
  ["Solar panels", 0.30], ["Inverter", 0.20], ["Batteries", 0.30],
  ["Mounting, cables and protection", 0.08], ["Installation and transport", 0.12],
];

type Item = Assessment["items"][number];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const connected = (xs: Item[]) => xs.reduce((s, i) => s + i.quantity * i.ratedWatts, 0);
const daily = (xs: Item[]) => xs.reduce((s, i) => s + i.quantity * i.ratedWatts * i.hoursPerDay, 0);
const toCoverage = (xs: Item[]): Coverage[] => xs.map((i) => ({ name: i.name, quantity: i.quantity, essential: i.essential }));
const half = (n: number) => Math.round(n * 2) / 2;

function buildOption(id: SystemOption["id"], title: string, tier: Tier, covered: Item[], notCovered: Item[], custom: boolean): SystemOption {
  let running = 0;
  const lines: QuoteLine[] = SHARES.map(([description, share], idx) => {
    const amount = idx === SHARES.length - 1 ? tier.price - running : Math.round((tier.price * share) / 1000) * 1000;
    running += amount;
    return { description, amount };
  });
  const usable = tier.batteryWh * USABLE_BATTERY;
  const avgLoad = Math.max(daily(covered) / 24, 1);
  const high = Math.min(48, half(usable / avgLoad));
  return {
    id, title, inverterW: tier.inverterW, batteryWh: tier.batteryWh, pvW: tier.pvW, totalNgn: tier.price, lines,
    covered: toCoverage(covered), notCovered: toCoverage(notCovered),
    backupHours: [Math.max(0.5, half(high * 0.6)), Math.max(0.5, high)], customDesignNeeded: custom,
  };
}

function cover(tier: Tier, ordered: Item[]) {
  const covered: Item[] = [], left: Item[] = [];
  for (const i of ordered) {
    const next = [...covered, i];
    if (connected(next) * SIMULTANEOUS <= tier.inverterW && daily(next) <= tier.pvW * SUN_HOURS) covered.push(i); else left.push(i);
  }
  return { covered, left };
}

export async function getRecommendationMock(a: Assessment): Promise<Recommendation> {
  await wait(900); // simulates the engine running
  const peak = connected(a.items) * SIMULTANEOUS;
  const essentialDaily = daily(a.items.filter((i) => i.essential));

  const fits = (t: Tier) => t.inverterW >= peak && t.pvW * SUN_HOURS >= daily(a.items) && t.batteryWh * USABLE_BATTERY >= (essentialDaily * a.backupHours) / 24;
  const fullTier = TIERS.find(fits) ?? TIERS[TIERS.length - 1];
  const custom = !TIERS.some(fits);
  const full = buildOption("full", "Full system", fullTier, a.items, [], custom);

  // Essential appliances are covered first.
  const ordered = [...a.items].sort((x, y) => Number(y.essential) - Number(x.essential));
  const first = ordered[0];
  const smallestNgn = (first && TIERS.find((t) => t.inverterW >= first.quantity * first.ratedWatts * SIMULTANEOUS && t.pvW * SUN_HOURS >= first.quantity * first.ratedWatts * first.hoursPerDay)?.price) ?? TIERS[0].price;

  let budget: SystemOption | null = null;
  let status: Recommendation["budgetStatus"] = "no_budget";
  if (a.budgetMax !== null) {
    if (!custom && a.budgetMax >= full.totalNgn) status = "covers_full";
    else {
      const tier = [...TIERS].reverse().find((t) => t.price <= a.budgetMax!);
      if (!tier) status = "below_minimum";
      else {
        const { covered, left } = cover(tier, ordered);
        if (covered.length === 0) status = "below_minimum";
        else { status = "below_full"; budget = buildOption("budget", "Fits your budget", tier, covered, left, false); }
      }
    }
  }

  // Budget too low: still show the smallest package that could run the priority appliances.
  let startingPackage: SystemOption | null = null;
  if (status === "below_minimum") {
    const t = TIERS.find((x) => x.price === smallestNgn);
    if (t) {
      const { covered, left } = cover(t, ordered);
      if (covered.length > 0) startingPackage = buildOption("starter", "Smallest starting package", t, covered, left, false);
    }
  }

  const warnings = [
    "These are example figures from a prototype, not real engineering results or prices.",
    "No site visit has taken place. An installer must check your roof, wiring and appliances.",
    "Motor start-up surges (air conditioners, pumps, freezers) are not fully modelled here.",
  ];
  if (custom) warnings.push("Your appliance list is larger than the biggest example package. An installer would need to design a custom system.");

  return {
    assessmentId: a.id, algorithmVersion: "MOCK-0.1", generatedAt: new Date().toISOString(),
    budgetStatus: status, budgetMax: a.budgetMax, smallestPackageNgn: smallestNgn, full, budget, startingPackage,
    assumptions: [
      `About ${SIMULTANEOUS * 100}% of your connected load is assumed to run at the same time.`,
      `About ${SUN_HOURS} hours of useful sunlight a day is assumed.`,
      `Only ${USABLE_BATTERY * 100}% of battery capacity is treated as usable.`,
      "Prices come from a placeholder package list, not a real price catalogue.",
      "Backup time is a rough range based on the covered appliances running together.",
    ],
    warnings,
  };
}

/* ---- Installer verification request (MOCK: saved in this browser only) ---- */
const VKEY = (id: string) => `powerup_mock_verification_${id}`;

export function getVerificationMock(id: string): VerificationRequest | null {
  try { const raw = window.localStorage.getItem(VKEY(id)); return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export async function requestVerificationMock(input: { assessmentId: string; optionId: "full" | "budget" | "starter"; consentGiven: boolean }): Promise<VerificationRequest> {
  await wait(700);
  if (!input.consentGiven) throw new Error("Consent is required.");
  const req: VerificationRequest = { assessmentId: input.assessmentId, optionId: input.optionId, consentGiven: true, customer: (() => { const s = getSessionMock(); return s ? { fullName: s.fullName, email: s.email, phone: s.phone } : undefined; })(), requestedAt: new Date().toISOString(), status: "awaiting_installer" };
  window.localStorage.setItem(VKEY(input.assessmentId), JSON.stringify(req));
  return req;
}