import { isValidPostcode, searchParamsSchema } from "@/lib/validation";

describe("validation", () => {
  describe("isValidPostcode", () => {
    it("should accept valid UK postcodes", () => {
      expect(isValidPostcode("SW1A 1AA")).toBe(true);
      expect(isValidPostcode("SW1A1AA")).toBe(true);
      expect(isValidPostcode("W1A 1AA")).toBe(true);
      expect(isValidPostcode("EC1A 1BB")).toBe(true);
      expect(isValidPostcode("M1 1AE")).toBe(true);
      expect(isValidPostcode("B33 8TH")).toBe(true);
      expect(isValidPostcode("CR2 6XH")).toBe(true);
      expect(isValidPostcode("DN55 1PT")).toBe(true);
    });

    it("should accept postcodes in lowercase", () => {
      expect(isValidPostcode("sw1a 1aa")).toBe(true);
      expect(isValidPostcode("m1 1ae")).toBe(true);
    });

    it("should accept postcodes with extra whitespace", () => {
      expect(isValidPostcode(" SW1A 1AA ")).toBe(true);
      expect(isValidPostcode("SW1A  1AA")).toBe(true);
    });

    it("should reject invalid postcodes", () => {
      expect(isValidPostcode("")).toBe(false);
      expect(isValidPostcode("INVALID")).toBe(false);
      expect(isValidPostcode("12345")).toBe(false);
      expect(isValidPostcode("SW1A")).toBe(false);
      expect(isValidPostcode("1AA")).toBe(false);
      expect(isValidPostcode("SW1A 1A")).toBe(false);
      expect(isValidPostcode("SW1A 1AAA")).toBe(false);
    });
  });

  describe("searchParamsSchema", () => {
    it("should validate correct search params", () => {
      const result = searchParamsSchema.parse({
        specialty: "110",
        postcode: "SW1A 1AA",
        radius: "25",
        mode: "nhs",
        includeIndependent: "true",
      });

      expect(result.specialty).toBe("110");
      expect(result.postcode).toBe("SW1A 1AA");
      expect(result.radius).toBe(25);
      expect(result.mode).toBe("nhs");
      expect(result.includeIndependent).toBe(true);
    });

    it("should apply default values", () => {
      const result = searchParamsSchema.parse({
        specialty: "110",
        postcode: "SW1A 1AA",
      });

      expect(result.radius).toBe(25);
      expect(result.mode).toBe("nhs");
      expect(result.includeIndependent).toBe(true);
    });

    it("should reject empty specialty", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "",
          postcode: "SW1A 1AA",
        })
      ).toThrow();
    });

    it("should reject empty postcode", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "110",
          postcode: "",
        })
      ).toThrow();
    });

    it("should reject invalid postcode format", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "110",
          postcode: "INVALID",
        })
      ).toThrow();
    });

    it("should reject radius below minimum", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "110",
          postcode: "SW1A 1AA",
          radius: "0",
        })
      ).toThrow();
    });

    it("should reject radius above maximum", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "110",
          postcode: "SW1A 1AA",
          radius: "150",
        })
      ).toThrow();
    });

    it("should reject invalid mode", () => {
      expect(() =>
        searchParamsSchema.parse({
          specialty: "110",
          postcode: "SW1A 1AA",
          mode: "invalid",
        })
      ).toThrow();
    });

    it("should accept self-pay mode", () => {
      const result = searchParamsSchema.parse({
        specialty: "110",
        postcode: "SW1A 1AA",
        mode: "self-pay",
      });

      expect(result.mode).toBe("self-pay");
    });

    it("should coerce string radius to number", () => {
      const result = searchParamsSchema.parse({
        specialty: "110",
        postcode: "SW1A 1AA",
        radius: "50",
      });

      expect(result.radius).toBe(50);
      expect(typeof result.radius).toBe("number");
    });

    it("should coerce string boolean to boolean", () => {
      const result = searchParamsSchema.parse({
        specialty: "110",
        postcode: "SW1A 1AA",
        includeIndependent: "false",
      });

      expect(result.includeIndependent).toBe(false);
      expect(typeof result.includeIndependent).toBe("boolean");
    });
  });
});
