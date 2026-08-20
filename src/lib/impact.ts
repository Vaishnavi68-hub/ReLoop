// ============================================================
// ReLoop — Impact Calculator
// ============================================================
import type { Item, ImpactMetrics } from '../types';

// Estimated average weight per item in kg
export const CATEGORY_WEIGHTS: Record<string, number> = {
  Furniture: 18,    // desks, tables, chairs — average
  Electronics: 3,   // monitors, computers, lights — average
  Books: 0.5,
  Clothing: 0.4,
  Appliances: 8,
  'Construction Materials': 25,
  Other: 5,
};

export function estimatedWeightKg(item: Item): number {
  const baseWeight = CATEGORY_WEIGHTS[item.category] ?? 5;
  // Item-specific overrides based on name keywords
  const name = item.name.toLowerCase();
  if (name.includes('desk')) return 20;
  if (name.includes('table')) return 25;
  if (name.includes('chair')) return 7;
  if (name.includes('laptop')) return 2;
  if (name.includes('computer') || name.includes('desktop')) return 4;
  if (name.includes('monitor')) return 3;
  if (name.includes('book') || name.includes('textbook')) return 0.5;
  if (name.includes('light') || name.includes('led') || name.includes('tube')) return 0.3;
  if (name.includes('fan')) return 3;
  if (name.includes('fridge') || name.includes('refrigerator')) return 45;
  if (name.includes('sofa')) return 40;
  return baseWeight;
}

export function wasteAvoidedKg(item: Item): number {
  return estimatedWeightKg(item) * item.quantity;
}

export function calculateImpactMetrics(items: Item[]): ImpactMetrics {
  const itemsListed = items.length;
  const itemsMatched = items.filter(i =>
    i.status === 'Accepted' || i.status === 'Transfer In Progress' || i.status === 'Reused'
  ).length;
  const itemsReused = items.filter(i => i.status === 'Reused').length;
  const successfulTransfers = items.filter(i =>
    i.status === 'Transfer In Progress' || i.status === 'Reused'
  ).length;

  const reusedItems = items.filter(i => i.status === 'Reused');
  const wasteAvoidedKgTotal = reusedItems.reduce((sum, i) => sum + wasteAvoidedKg(i), 0);

  const demandSatisfied = reusedItems.reduce((sum, i) => sum + i.quantity, 0);

  return {
    itemsListed,
    itemsMatched,
    itemsReused,
    successfulTransfers,
    wasteAvoidedKg: Math.round(wasteAvoidedKgTotal),
    demandSatisfied,
  };
}
