// MOCK ASSESSMENT SERVICE. Saves to this browser only. The backend will replace these functions.
import { EMPTY_DRAFT, type Assessment, type AssessmentDraft } from "@/types/assessment";

const DRAFT_KEY = "powerup_mock_assessment_draft";
const ITEM_KEY = (id: string) => `powerup_mock_assessment_${id}`;

export function loadDraftMock(): AssessmentDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? { ...EMPTY_DRAFT, ...JSON.parse(raw) } : EMPTY_DRAFT;
  } catch {
    return EMPTY_DRAFT;
  }
}

export function saveDraftMock(draft: AssessmentDraft) {
  try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage full or blocked: ignore */ }
}

export function clearDraftMock() {
  try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
}

export async function submitAssessmentMock(d: AssessmentDraft): Promise<Assessment> {
  await new Promise((r) => setTimeout(r, 700));
  const toNum = (s: string) => (s.trim() === "" ? null : Number(s));
  const assessment: Assessment = {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    state: d.state, city: d.city.trim(), area: d.area.trim(),
    propertyType: d.propertyType as Assessment["propertyType"],
    bedrooms: d.bedrooms as Assessment["bedrooms"],
    gridSupply: d.gridSupply as Assessment["gridSupply"],
    items: d.items.map((i) => ({
      name: i.name.trim(), quantity: Number(i.quantity), ratedWatts: Number(i.ratedWatts),
      surgeWatts: i.surgeWatts, hoursPerDay: Number(i.hoursPerDay), period: i.period, essential: i.essential,
    })),
    backupHours: Number(d.backupHours),
    budgetMin: toNum(d.budgetMin), budgetMax: toNum(d.budgetMax),
    notes: d.notes.trim(),
  };
  window.localStorage.setItem(ITEM_KEY(assessment.id), JSON.stringify(assessment));
  // The draft is kept on purpose, so the user can come back and edit their answers.
  return assessment;
}

export function getAssessmentMock(id: string): Assessment | null {
  try {
    const raw = window.localStorage.getItem(ITEM_KEY(id));
    return raw ? (JSON.parse(raw) as Assessment) : null;
  } catch {
    return null;
  }
}