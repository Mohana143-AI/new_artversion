import type { CreatorProfile, SmartMatchInput, SmartMatchResult } from '../types/artverse';

/**
 * Transparent rule-based Smart Art Match scoring engine.
 * Ranks creators using category alignment, style keywords, budget fit,
 * delivery SLA, availability, and verified review track record.
 */
export function computeSmartMatches(
  creators: CreatorProfile[],
  input: SmartMatchInput
): SmartMatchResult[] {
  const requirementTokens = input.requirements
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 3);

  const scored = creators.map((creator) => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Category compatibility (35 pts)
    if (!input.categoryId || creator.categories.includes(input.categoryId)) {
      score += 35;
      if (input.categoryId) {
        reasons.push('Specializes in your selected creative category');
      }
    }

    // 2. Budget fit (25 pts)
    if (input.budget >= creator.minBudget && input.budget <= creator.maxBudget) {
      score += 25;
      reasons.push(`Fits comfortably within ₹${input.budget.toLocaleString('en-IN')} budget`);
    } else if (input.budget >= creator.minBudget * 0.8) {
      score += 12;
      reasons.push('Close to your target budget range');
    }

    // 3. Style & keyword match (20 pts)
    const styleLower = input.preferredStyle.toLowerCase();
    const hasStyleMatch =
      !styleLower ||
      creator.styles.some((s) => s.toLowerCase().includes(styleLower)) ||
      creator.specialty.toLowerCase().includes(styleLower);

    if (hasStyleMatch && styleLower) {
      score += 14;
      reasons.push(`Matches "${input.preferredStyle}" aesthetic direction`);
    }

    const corpus = `${creator.headline} ${creator.bio} ${creator.specialty} ${creator.styles.join(' ')}`.toLowerCase();
    const tokenHits = requirementTokens.filter((tok) => corpus.includes(tok));
    if (tokenHits.length > 0) {
      score += Math.min(6, tokenHits.length * 2);
      reasons.push(`Portfolio aligns with "${tokenHits.slice(0, 2).join(', ')}"`);
    }

    // 4. Availability & deadline SLA (10 pts)
    if (creator.isAvailable) {
      score += 5;
      if (input.deadlineDays >= creator.avgDeliveryDays) {
        score += 5;
        reasons.push(`Typical ${creator.avgDeliveryDays}-day turnaround meets deadline`);
      }
    }

    // 5. Verified reputation & ratings (10 pts)
    const ratingScore = Math.round((creator.ratingAvg / 5) * 6);
    score += ratingScore + (creator.isVerified ? 4 : 0);
    if (creator.isVerified) {
      reasons.push(`Verified ArtVerse creator (${creator.ratingAvg.toFixed(1)}★ · ${creator.reviewCount} reviews)`);
    }

    return {
      creator,
      matchPercentage: Math.min(99, Math.max(25, score)),
      reasons: reasons.length > 0 ? reasons : ['Active studio accepting custom briefs'],
    };
  });

  return scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
}
