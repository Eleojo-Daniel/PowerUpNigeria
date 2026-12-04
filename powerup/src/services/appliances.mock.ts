// MOCK APPLIANCE CATALOGUE. The wattages and hours below are EXAMPLES ONLY, not engineering data.
// The real, editable catalogue will come from the backend, with values checked by your installer mentor.
import type { ApplianceCatalogueItem } from "@/types/assessment";

const MOCK: ApplianceCatalogueItem[] = [
  { id: "led-bulb", name: "LED bulb", category: "Lighting", defaultWatts: 10, defaultHours: 6 },
  { id: "ceiling-fan", name: "Ceiling fan", category: "Cooling", defaultWatts: 75, defaultHours: 8 },
  { id: "standing-fan", name: "Standing fan", category: "Cooling", defaultWatts: 60, defaultHours: 8 },
  { id: "ac-1hp", name: "Air conditioner (1 HP)", category: "Cooling", defaultWatts: 800, defaultSurgeWatts: 2400, defaultHours: 6 },
  { id: "ac-1-5hp", name: "Air conditioner (1.5 HP)", category: "Cooling", defaultWatts: 1100, defaultSurgeWatts: 3300, defaultHours: 6 },
  { id: "fridge", name: "Refrigerator", category: "Kitchen", defaultWatts: 150, defaultSurgeWatts: 450, defaultHours: 24 },
  { id: "freezer", name: "Chest freezer", category: "Kitchen", defaultWatts: 200, defaultSurgeWatts: 600, defaultHours: 24 },
  { id: "microwave", name: "Microwave oven", category: "Kitchen", defaultWatts: 1000, defaultHours: 0.5 },
  { id: "blender", name: "Blender", category: "Kitchen", defaultWatts: 400, defaultHours: 0.25 },
  { id: "tv", name: "Television", category: "Entertainment", defaultWatts: 100, defaultHours: 5 },
  { id: "decoder", name: "Decoder / set-top box", category: "Entertainment", defaultWatts: 25, defaultHours: 5 },
  { id: "laptop", name: "Laptop", category: "Electronics", defaultWatts: 65, defaultHours: 6 },
  { id: "router", name: "Wi-Fi router", category: "Electronics", defaultWatts: 12, defaultHours: 24 },
  { id: "phone-charger", name: "Phone charger", category: "Electronics", defaultWatts: 10, defaultHours: 3 },
  { id: "iron", name: "Electric iron", category: "Household", defaultWatts: 1000, defaultHours: 0.5 },
  { id: "washing-machine", name: "Washing machine", category: "Household", defaultWatts: 500, defaultSurgeWatts: 1500, defaultHours: 1 },
  { id: "water-pump", name: "Water pump", category: "Household", defaultWatts: 750, defaultSurgeWatts: 2200, defaultHours: 1 },
];

export async function getApplianceCatalogueMock(): Promise<ApplianceCatalogueItem[]> {
  await new Promise((r) => setTimeout(r, 400)); // simulates a network request
  return MOCK;
}
