import {
  compareNhsMode,
  compareSelfPayMode,
  rankProviders,
  getCqcRatingScore,
  type RankableProvider,
} from "@/lib/ranking";

describe("ranking", () => {
  describe("getCqcRatingScore", () => {
    it("should return correct scores for each rating", () => {
      expect(getCqcRatingScore("Outstanding")).toBe(4);
      expect(getCqcRatingScore("Good")).toBe(3);
      expect(getCqcRatingScore("Requires Improvement")).toBe(2);
      expect(getCqcRatingScore("Inadequate")).toBe(1);
      expect(getCqcRatingScore("Not Rated")).toBe(0);
    });

    it("should return 0 for null or undefined", () => {
      expect(getCqcRatingScore(null)).toBe(0);
      expect(getCqcRatingScore(undefined)).toBe(0);
    });

    it("should return 0 for unknown ratings", () => {
      expect(getCqcRatingScore("Unknown")).toBe(0);
      expect(getCqcRatingScore("")).toBe(0);
    });
  });

  describe("compareNhsMode", () => {
    const createProvider = (
      overrides: Partial<RankableProvider> = {}
    ): RankableProvider => ({
      id: "test",
      name: "Test Provider",
      pctWithin18w: 70,
      cqcRatingScore: 3,
      distance: 10,
      ...overrides,
    });

    it("should rank higher wait percentage first", () => {
      const a = createProvider({ pctWithin18w: 80 });
      const b = createProvider({ pctWithin18w: 70 });

      expect(compareNhsMode(a, b)).toBeLessThan(0);
      expect(compareNhsMode(b, a)).toBeGreaterThan(0);
    });

    it("should rank by CQC score when wait percentage is equal", () => {
      const a = createProvider({ pctWithin18w: 70, cqcRatingScore: 4 });
      const b = createProvider({ pctWithin18w: 70, cqcRatingScore: 3 });

      expect(compareNhsMode(a, b)).toBeLessThan(0);
      expect(compareNhsMode(b, a)).toBeGreaterThan(0);
    });

    it("should rank by distance when wait and CQC are equal", () => {
      const a = createProvider({ pctWithin18w: 70, cqcRatingScore: 3, distance: 5 });
      const b = createProvider({ pctWithin18w: 70, cqcRatingScore: 3, distance: 10 });

      expect(compareNhsMode(a, b)).toBeLessThan(0);
      expect(compareNhsMode(b, a)).toBeGreaterThan(0);
    });

    it("should handle null distances by placing them last", () => {
      const a = createProvider({ distance: null });
      const b = createProvider({ distance: 10 });

      expect(compareNhsMode(a, b)).toBeGreaterThan(0);
      expect(compareNhsMode(b, a)).toBeLessThan(0);
    });

    it("should treat both null distances as equal", () => {
      const a = createProvider({ distance: null });
      const b = createProvider({ distance: null });

      expect(compareNhsMode(a, b)).toBe(0);
    });
  });

  describe("compareSelfPayMode", () => {
    const createProvider = (
      overrides: Partial<RankableProvider> = {}
    ): RankableProvider => ({
      id: "test",
      name: "Test Provider",
      pctWithin18w: 70,
      cqcRatingScore: 3,
      distance: 10,
      minGbp: 1000,
      maxGbp: 2000,
      ...overrides,
    });

    it("should rank higher wait percentage first", () => {
      const a = createProvider({ pctWithin18w: 80 });
      const b = createProvider({ pctWithin18w: 70 });

      expect(compareSelfPayMode(a, b)).toBeLessThan(0);
      expect(compareSelfPayMode(b, a)).toBeGreaterThan(0);
    });

    it("should rank by price when wait percentage is equal", () => {
      const a = createProvider({ pctWithin18w: 70, minGbp: 800 });
      const b = createProvider({ pctWithin18w: 70, minGbp: 1000 });

      expect(compareSelfPayMode(a, b)).toBeLessThan(0);
      expect(compareSelfPayMode(b, a)).toBeGreaterThan(0);
    });

    it("should rank by CQC when wait and price are equal", () => {
      const a = createProvider({
        pctWithin18w: 70,
        minGbp: 1000,
        cqcRatingScore: 4,
      });
      const b = createProvider({
        pctWithin18w: 70,
        minGbp: 1000,
        cqcRatingScore: 3,
      });

      expect(compareSelfPayMode(a, b)).toBeLessThan(0);
      expect(compareSelfPayMode(b, a)).toBeGreaterThan(0);
    });

    it("should handle null prices by placing them last", () => {
      const a = createProvider({ minGbp: null });
      const b = createProvider({ minGbp: 1000 });

      // When prices are different (null vs number), provider with price should rank higher
      expect(compareSelfPayMode(b, a)).toBeLessThan(0);
    });
  });

  describe("rankProviders", () => {
    const providers: RankableProvider[] = [
      {
        id: "1",
        name: "Provider A",
        pctWithin18w: 70,
        cqcRatingScore: 3,
        distance: 10,
      },
      {
        id: "2",
        name: "Provider B",
        pctWithin18w: 85,
        cqcRatingScore: 4,
        distance: 15,
      },
      {
        id: "3",
        name: "Provider C",
        pctWithin18w: 75,
        cqcRatingScore: 3,
        distance: 5,
      },
    ];

    it("should rank providers in NHS mode correctly", () => {
      const ranked = rankProviders(providers, "nhs");

      expect(ranked[0].id).toBe("2"); // 85% wait
      expect(ranked[1].id).toBe("3"); // 75% wait
      expect(ranked[2].id).toBe("1"); // 70% wait
    });

    it("should rank providers in self-pay mode correctly", () => {
      const providersWithPrices: RankableProvider[] = [
        { ...providers[0], minGbp: 1000, maxGbp: 2000 },
        { ...providers[1], minGbp: 1500, maxGbp: 2500 },
        { ...providers[2], minGbp: 800, maxGbp: 1500 },
      ];

      const ranked = rankProviders(providersWithPrices, "self-pay");

      expect(ranked[0].id).toBe("2"); // 85% wait (highest wait wins)
      expect(ranked[1].id).toBe("3"); // 75% wait, £800 min
      expect(ranked[2].id).toBe("1"); // 70% wait
    });

    it("should not modify the original array", () => {
      const original = [...providers];
      rankProviders(providers, "nhs");

      expect(providers).toEqual(original);
    });
  });
});
