export type PropertyType = "apartment" | "detached_house" | "duplex" | "other";
export type GridSupply = "none" | "under_4h" | "4_to_12h" | "over_12h";
export type UsagePeriod = "day" | "night" | "both";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartment / flat",
  detached_house: "Detached house",
  duplex: "Duplex",
  other: "Other",
};

export const GRID_SUPPLY_LABELS: Record<GridSupply, string> = {
  none: "No grid supply",
  under_4h: "Less than 4 hours a day",
  "4_to_12h": "4 to 12 hours a day",
  over_12h: "More than 12 hours a day",
};

export const PERIOD_LABELS: Record<UsagePeriod, string> = {
  day: "Daytime",
  night: "Night-time",
  both: "Day and night",
};

// Form values are kept as strings while the user types. They become numbers on submit.
export type ApplianceDraft = {
  uid: string;
  catalogueId?: string;
  name: string;
  quantity: string;
  ratedWatts: string;
  surgeWatts?: number;
  hoursPerDay: string;
  period: UsagePeriod;
  essential: boolean;
};

export type AssessmentDraft = {
  state: string;
  city: string;
  area: string;
  propertyType: PropertyType | "";
  bedrooms: Bedrooms | "";
  gridSupply: GridSupply | "";
  items: ApplianceDraft[];
  backupHours: string;
  budgetMin: string;
  budgetMax: string;
  notes: string;
};

export const EMPTY_DRAFT: AssessmentDraft = {
  state: "", city: "", area: "", propertyType: "", bedrooms: "", gridSupply: "",
  items: [], backupHours: "", budgetMin: "", budgetMax: "", notes: "",
};

export type Assessment = {
  id: string;
  createdAt: string;
  state: string; city: string; area: string;
  propertyType: PropertyType;
  bedrooms: Bedrooms;
  gridSupply: GridSupply;
  items: { name: string; quantity: number; ratedWatts: number; surgeWatts?: number; hoursPerDay: number; period: UsagePeriod; essential: boolean }[];
  backupHours: number;
  budgetMin: number | null;
  budgetMax: number | null;
  notes: string;
};

export type ApplianceCatalogueItem = {
  id: string;
  name: string;
  category: string;
  defaultWatts: number;
  defaultSurgeWatts?: number;
  defaultHours: number;
};

export type Bedrooms = "studio" | "1" | "2" | "3" | "4" | "5_plus";

export const BEDROOM_LABELS: Record<Bedrooms, string> = {
  studio: "Self-contained / studio",
  "1": "1 bedroom",
  "2": "2 bedrooms",
  "3": "3 bedrooms",
  "4": "4 bedrooms",
  "5_plus": "5 or more bedrooms",
};