import { z } from "zod";

/**
 * UK postcode regex pattern
 * Matches formats like: SW1A 1AA, SW1A1AA, W1A 1AA, etc.
 */
const UK_POSTCODE_PATTERN = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i;

/**
 * Normalize a postcode by trimming and collapsing multiple spaces
 */
function normalizePostcodeForValidation(postcode: string): string {
  return postcode.trim().replace(/\s+/g, " ");
}

/**
 * Validate a UK postcode format
 */
export function isValidPostcode(postcode: string): boolean {
  const normalized = normalizePostcodeForValidation(postcode);
  return UK_POSTCODE_PATTERN.test(normalized);
}

/**
 * Zod schema for search API query parameters
 */
export const searchParamsSchema = z.object({
  specialty: z.string().min(1, "Specialty is required"),
  postcode: z
    .string()
    .min(1, "Postcode is required")
    .refine(isValidPostcode, "Invalid UK postcode format"),
  radius: z.coerce
    .number()
    .min(1, "Radius must be at least 1 mile")
    .max(100, "Radius must be at most 100 miles")
    .default(25),
  mode: z.enum(["nhs", "self-pay"]).default("nhs"),
  includeIndependent: z
    .string()
    .transform((val) => val !== "false")
    .default("true"),
});

export type SearchParams = z.infer<typeof searchParamsSchema>;

/**
 * Zod schema for specialty dropdown options
 */
export const specialtySchema = z.object({
  id: z.string(),
  tfcCode: z.string(),
  name: z.string(),
});

export type Specialty = z.infer<typeof specialtySchema>;

/**
 * Zod schema for provider search result
 */
export const providerResultSchema = z.object({
  id: z.string(),
  odsCode: z.string(),
  name: z.string(),
  isIndependent: z.boolean(),
  pctWithin18w: z.number(),
  totalPathways: z.number(),
  cqcRating: z.string().nullable(),
  cqcRatingScore: z.number(),
  distance: z.number().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  minGbp: z.number().nullable(),
  maxGbp: z.number().nullable(),
});

export type ProviderResult = z.infer<typeof providerResultSchema>;

/**
 * Zod schema for search API response
 */
export const searchResponseSchema = z.object({
  results: z.array(providerResultSchema),
  specialty: specialtySchema,
  userLocation: z.object({
    postcode: z.string(),
    latitude: z.number(),
    longitude: z.number(),
  }),
  searchParams: z.object({
    radius: z.number(),
    mode: z.enum(["nhs", "self-pay"]),
    includeIndependent: z.boolean(),
  }),
  totalCount: z.number(),
});

export type SearchResponse = z.infer<typeof searchResponseSchema>;

/**
 * Parse and validate search query parameters
 */
export function parseSearchParams(params: URLSearchParams): SearchParams {
  const raw = {
    specialty: params.get("specialty") || "",
    postcode: params.get("postcode") || "",
    radius: params.get("radius") || "25",
    mode: params.get("mode") || "nhs",
    includeIndependent: params.get("includeIndependent") || "true",
  };

  return searchParamsSchema.parse(raw);
}
