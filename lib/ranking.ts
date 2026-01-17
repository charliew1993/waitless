/**
 * CQC Rating scores
 * Outstanding=4, Good=3, RequiresImprovement=2, Inadequate=1, NotRated=0
 */
export const CQC_RATING_SCORES: Record<string, number> = {
  Outstanding: 4,
  Good: 3,
  "Requires Improvement": 2,
  Inadequate: 1,
  "Not Rated": 0,
};

export type PaymentMode = "nhs" | "self-pay";

export interface RankableProvider {
  id: string;
  name: string;
  pctWithin18w: number;
  cqcRatingScore: number;
  distance: number | null;
  minGbp?: number | null;
  maxGbp?: number | null;
}

/**
 * Compare two providers for NHS mode ranking
 * Sort order: pctWithin18w DESC → CQC rank DESC → distance ASC
 */
export function compareNhsMode(a: RankableProvider, b: RankableProvider): number {
  // Primary: Higher wait percentage is better
  const waitDiff = b.pctWithin18w - a.pctWithin18w;
  if (waitDiff !== 0) return waitDiff;

  // Secondary: Higher CQC rating is better
  const cqcDiff = b.cqcRatingScore - a.cqcRatingScore;
  if (cqcDiff !== 0) return cqcDiff;

  // Tertiary: Closer distance is better
  // Handle null distances by placing them at the end
  if (a.distance === null && b.distance === null) return 0;
  if (a.distance === null) return 1;
  if (b.distance === null) return -1;
  return a.distance - b.distance;
}

/**
 * Compare two providers for Self-pay mode ranking
 * Sort order: pctWithin18w DESC → minGbp ASC → CQC rank DESC → distance ASC
 */
export function compareSelfPayMode(a: RankableProvider, b: RankableProvider): number {
  // Primary: Higher wait percentage is better
  const waitDiff = b.pctWithin18w - a.pctWithin18w;
  if (waitDiff !== 0) return waitDiff;

  // Secondary: Lower price is better
  // Handle null prices by placing them at the end
  const aPrice = a.minGbp ?? Infinity;
  const bPrice = b.minGbp ?? Infinity;
  const priceDiff = aPrice - bPrice;
  if (priceDiff !== 0) return priceDiff;

  // Tertiary: Higher CQC rating is better
  const cqcDiff = b.cqcRatingScore - a.cqcRatingScore;
  if (cqcDiff !== 0) return cqcDiff;

  // Quaternary: Closer distance is better
  if (a.distance === null && b.distance === null) return 0;
  if (a.distance === null) return 1;
  if (b.distance === null) return -1;
  return a.distance - b.distance;
}

/**
 * Rank providers based on payment mode
 */
export function rankProviders(
  providers: RankableProvider[],
  mode: PaymentMode
): RankableProvider[] {
  const sorted = [...providers];

  if (mode === "nhs") {
    sorted.sort(compareNhsMode);
  } else {
    sorted.sort(compareSelfPayMode);
  }

  return sorted;
}

/**
 * Convert CQC rating string to numeric score
 */
export function getCqcRatingScore(rating: string | null | undefined): number {
  if (!rating) return 0;
  return CQC_RATING_SCORES[rating] ?? 0;
}
