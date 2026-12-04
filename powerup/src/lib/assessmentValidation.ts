import type { AssessmentDraft } from "@/types/assessment";

// Errors are a flat map. The key is the id of the field to show the message beside.
export type Errors = Record<string, string>;
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export function validateProperty(d: AssessmentDraft): Errors {
  const e: Errors = {};
  if (!d.state) e.state = "Choose your state.";
  if (d.city.trim().length < 2) e.city = "Enter your city or town.";
  if (d.area.trim().length < 2) e.area = "Enter your area or neighbourhood.";
  if (!d.propertyType) e.propertyType = "Choose your property type.";
  if (!d.bedrooms) e.bedrooms = "Choose the number of bedrooms.";
  if (!d.gridSupply) e.gridSupply = "Choose how reliable your grid supply is.";
  return e;
}

export function validateAppliances(d: AssessmentDraft): Errors {
  const e: Errors = {};
  if (d.items.length === 0) e["add-appliance"] = "Add at least one appliance to continue.";
  for (const i of d.items) {
    const p = `item-${i.uid}`;
    if (!i.name.trim()) e[`${p}-name`] = "Enter a name.";
    const q = num(i.quantity);
    if (!Number.isInteger(q) || q < 1 || q > 99) e[`${p}-quantity`] = "Enter a whole number from 1 to 99.";
    const w = num(i.ratedWatts);
    if (!(w >= 1 && w <= 20000)) e[`${p}-watts`] = "Enter watts from 1 to 20,000.";
    const h = num(i.hoursPerDay);
    if (!(h > 0 && h <= 24)) e[`${p}-hours`] = "Enter hours from 0.25 to 24.";
  }
  return e;
}

export function validateBackup(d: AssessmentDraft): Errors {
  const e: Errors = {};
  const b = num(d.backupHours);
  if (!(b >= 1 && b <= 48)) e.backupHours = "Enter backup hours from 1 to 48.";
  const min = num(d.budgetMin), max = num(d.budgetMax);
  if (d.budgetMin.trim() && !(min >= 0)) e.budgetMin = "Enter a valid amount in naira.";
  if (d.budgetMax.trim() && !(max >= 0)) e.budgetMax = "Enter a valid amount in naira.";
  if (!e.budgetMin && !e.budgetMax && d.budgetMin.trim() && d.budgetMax.trim() && max < min) e.budgetMax = "The highest budget must not be lower than the lowest.";
  return e;
}

export const validators = [validateProperty, validateAppliances, validateBackup, () => ({}) as Errors];