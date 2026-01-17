import { searchResponseSchema, type SearchResponse } from "@/lib/validation";

describe("API Response Schema", () => {
  describe("searchResponseSchema", () => {
    const validResponse: SearchResponse = {
      results: [
        {
          id: "cltest123",
          odsCode: "RJ1",
          name: "Test Hospital",
          isIndependent: false,
          pctWithin18w: 75.5,
          totalPathways: 1250,
          cqcRating: "Good",
          cqcRatingScore: 3,
          distance: 5.2,
          latitude: 51.5,
          longitude: -0.1,
          minGbp: null,
          maxGbp: null,
        },
      ],
      specialty: {
        id: "clspec123",
        tfcCode: "110",
        name: "Trauma and Orthopaedics",
      },
      userLocation: {
        postcode: "SW1A 1AA",
        latitude: 51.5014,
        longitude: -0.1419,
      },
      searchParams: {
        radius: 25,
        mode: "nhs",
        includeIndependent: true,
      },
      totalCount: 1,
    };

    it("should validate a correct response", () => {
      expect(() => searchResponseSchema.parse(validResponse)).not.toThrow();
    });

    it("should validate response with empty results", () => {
      const emptyResponse = {
        ...validResponse,
        results: [],
        totalCount: 0,
      };
      expect(() => searchResponseSchema.parse(emptyResponse)).not.toThrow();
    });

    it("should validate response with self-pay mode", () => {
      const selfPayResponse = {
        ...validResponse,
        results: [
          {
            ...validResponse.results[0],
            isIndependent: true,
            minGbp: 1500,
            maxGbp: 3000,
          },
        ],
        searchParams: {
          ...validResponse.searchParams,
          mode: "self-pay" as const,
        },
      };
      expect(() => searchResponseSchema.parse(selfPayResponse)).not.toThrow();
    });

    it("should validate response with null distance", () => {
      const responseWithNullDistance = {
        ...validResponse,
        results: [
          {
            ...validResponse.results[0],
            distance: null,
            latitude: null,
            longitude: null,
          },
        ],
      };
      expect(() => searchResponseSchema.parse(responseWithNullDistance)).not.toThrow();
    });

    it("should validate response with null CQC rating", () => {
      const responseWithNullCqc = {
        ...validResponse,
        results: [
          {
            ...validResponse.results[0],
            cqcRating: null,
            cqcRatingScore: 0,
          },
        ],
      };
      expect(() => searchResponseSchema.parse(responseWithNullCqc)).not.toThrow();
    });

    it("should reject response missing required fields", () => {
      const invalidResponse = {
        results: validResponse.results,
        // missing specialty, userLocation, searchParams, totalCount
      };
      expect(() => searchResponseSchema.parse(invalidResponse)).toThrow();
    });

    it("should reject response with invalid mode", () => {
      const invalidModeResponse = {
        ...validResponse,
        searchParams: {
          ...validResponse.searchParams,
          mode: "invalid",
        },
      };
      expect(() => searchResponseSchema.parse(invalidModeResponse)).toThrow();
    });

    it("should reject response with invalid result shape", () => {
      const invalidResultResponse = {
        ...validResponse,
        results: [
          {
            id: "test",
            // missing required fields
          },
        ],
      };
      expect(() => searchResponseSchema.parse(invalidResultResponse)).toThrow();
    });

    it("should validate multiple results", () => {
      const multipleResults = {
        ...validResponse,
        results: [
          validResponse.results[0],
          {
            ...validResponse.results[0],
            id: "cltest456",
            odsCode: "RJ2",
            name: "Another Hospital",
          },
          {
            ...validResponse.results[0],
            id: "cltest789",
            odsCode: "NDA01",
            name: "Private Clinic",
            isIndependent: true,
            minGbp: 2000,
            maxGbp: 4000,
          },
        ],
        totalCount: 3,
      };
      expect(() => searchResponseSchema.parse(multipleResults)).not.toThrow();
    });
  });
});
