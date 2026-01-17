import { haversine, normalizePostcode } from "@/lib/geocode";

describe("geocode", () => {
  describe("normalizePostcode", () => {
    it("should remove spaces and convert to uppercase", () => {
      expect(normalizePostcode("sw1a 1aa")).toBe("SW1A1AA");
      expect(normalizePostcode("SW1A 1AA")).toBe("SW1A1AA");
      expect(normalizePostcode("sw1a1aa")).toBe("SW1A1AA");
      expect(normalizePostcode("  SW1A  1AA  ")).toBe("SW1A1AA");
    });

    it("should handle postcodes with different formats", () => {
      expect(normalizePostcode("W1A 1AA")).toBe("W1A1AA");
      expect(normalizePostcode("EC1A 1BB")).toBe("EC1A1BB");
      expect(normalizePostcode("M1 1AE")).toBe("M11AE");
      expect(normalizePostcode("B33 8TH")).toBe("B338TH");
    });
  });

  describe("haversine", () => {
    it("should return 0 for same coordinates", () => {
      const result = haversine(51.5074, -0.1278, 51.5074, -0.1278);
      expect(result).toBe(0);
    });

    it("should calculate distance between London and Manchester", () => {
      // London (Westminster): 51.5014, -0.1419
      // Manchester: 53.4808, -2.2426
      const result = haversine(51.5014, -0.1419, 53.4808, -2.2426);

      // Distance should be approximately 163 miles
      expect(result).toBeGreaterThan(160);
      expect(result).toBeLessThan(170);
    });

    it("should calculate distance between London and Birmingham", () => {
      // London (Westminster): 51.5014, -0.1419
      // Birmingham: 52.4862, -1.8904
      const result = haversine(51.5014, -0.1419, 52.4862, -1.8904);

      // Distance should be approximately 100-110 miles
      expect(result).toBeGreaterThan(95);
      expect(result).toBeLessThan(115);
    });

    it("should be symmetric", () => {
      const londonLat = 51.5014;
      const londonLon = -0.1419;
      const manchesterLat = 53.4808;
      const manchesterLon = -2.2426;

      const distance1 = haversine(londonLat, londonLon, manchesterLat, manchesterLon);
      const distance2 = haversine(manchesterLat, manchesterLon, londonLat, londonLon);

      expect(distance1).toBeCloseTo(distance2, 10);
    });

    it("should calculate short distances accurately", () => {
      // Two points roughly 1 mile apart in London
      const lat1 = 51.5074;
      const lon1 = -0.1278;
      const lat2 = 51.5219; // ~1 mile north
      const lon2 = -0.1278;

      const result = haversine(lat1, lon1, lat2, lon2);

      expect(result).toBeGreaterThan(0.9);
      expect(result).toBeLessThan(1.1);
    });
  });
});
