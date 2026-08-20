// ============================================================
// ReLoop — Matching Algorithm
// ============================================================
import type { Item, RecipientOrg, MatchResult } from '../types';
import { haversineDistance } from './location';

// Condition compatibility: which donor conditions satisfy which recipient needs
const CONDITION_SCORE: Record<string, Record<string, number>> = {
  Good:       { Good: 1.0, Repairable: 1.0, Poor: 1.0 },
  Repairable: { Good: 0.6, Repairable: 1.0, Poor: 1.0 },
  Poor:       { Good: 0.2, Repairable: 0.5, Poor: 1.0 },
};

export function calculateMatchScore(
  item: Item,
  org: RecipientOrg,
  requestedQty?: number
): MatchResult {
  const reasons: string[] = [];
  let score = 0;

  // 1. Category match (30 points)
  const categoryNeed = org.needs.find(n => n.category === item.category);
  if (categoryNeed) {
    score += 30;
    reasons.push('Matching category');
  } else {
    // no point continuing if category doesn't match
    return { score: 0, reasons: ['Category mismatch'], distance: 0, quantitySatisfied: false };
  }

  // 2. Quantity sufficiency (25 points)
  const needed = requestedQty ?? categoryNeed.quantity;
  const quantitySatisfied = item.quantity >= needed;
  if (quantitySatisfied) {
    score += 25;
    reasons.push('Sufficient quantity available');
  } else if (item.quantity >= needed * 0.5) {
    score += 12;
    reasons.push('Partially meets quantity need');
  } else {
    reasons.push('Limited quantity');
  }

  // 3. Condition (20 points)
  const condScore = CONDITION_SCORE[item.condition]?.['Good'] ?? 0.5;
  const condPoints = Math.round(condScore * 20);
  score += condPoints;
  if (condPoints >= 16) reasons.push('Good condition');
  else if (condPoints >= 10) reasons.push('Repairable — usable with minor work');
  else reasons.push('Poor condition — may need significant repair');

  // 4. Distance (25 points) — prefer under 10 km
  const dist = haversineDistance(item.coordinates, org.coordinates);
  let distPoints = 0;
  if (dist < 2) distPoints = 25;
  else if (dist < 5) distPoints = 22;
  else if (dist < 10) distPoints = 18;
  else if (dist < 20) distPoints = 12;
  else if (dist < 50) distPoints = 6;
  else distPoints = 2;
  score += distPoints;

  if (dist < 5) reasons.push(`Very close — ${dist.toFixed(1)} km away`);
  else if (dist < 15) reasons.push(`Nearby — ${dist.toFixed(1)} km away`);
  else reasons.push(`${dist.toFixed(1)} km away`);

  return {
    score: Math.min(100, Math.round(score)),
    reasons,
    distance: parseFloat(dist.toFixed(1)),
    quantitySatisfied,
  };
}

export function getTopMatches(item: Item, orgs: RecipientOrg[], topN = 5) {
  return orgs
    .map(org => ({ org, match: calculateMatchScore(item, org) }))
    .filter(m => m.match.score > 0)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, topN);
}
