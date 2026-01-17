import prisma from "./db";

/**
 * Normalize a UK postcode by removing spaces and converting to uppercase
 */
export function normalizePostcode(postcode: string): string {
  return postcode.replace(/\s+/g, "").toUpperCase();
}

/**
 * Calculate distance between two points using Haversine formula
 * @returns Distance in miles
 */
export function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

/**
 * Look up coordinates for a UK postcode using postcodes.io API
 */
async function geocodeViaApi(postcode: string): Promise<GeoLocation | null> {
  try {
    const response = await fetch(
      `https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (data.status === 200 && data.result) {
      return {
        latitude: data.result.latitude,
        longitude: data.result.longitude,
      };
    }

    return null;
  } catch (error) {
    console.error("Postcode API error:", error);
    return null;
  }
}

/**
 * Look up coordinates for a UK postcode
 * First checks local database, then falls back to postcodes.io API
 * @returns GeoLocation or null if not found
 */
export async function geocodePostcode(
  postcode: string
): Promise<GeoLocation | null> {
  const normalized = normalizePostcode(postcode);

  // Try local database first
  const result = await prisma.postcodeGeo.findUnique({
    where: { postcode: normalized },
    select: { latitude: true, longitude: true },
  });

  if (result) {
    return result;
  }

  // Fall back to postcodes.io API
  return geocodeViaApi(postcode);
}

/**
 * Calculate distance from a point to a provider
 * @returns Distance in miles or null if provider has no coordinates
 */
export function calculateDistanceToProvider(
  userLat: number,
  userLon: number,
  providerLat: number | null,
  providerLon: number | null
): number | null {
  if (providerLat === null || providerLon === null) {
    return null;
  }

  return haversine(userLat, userLon, providerLat, providerLon);
}
