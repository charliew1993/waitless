import { NextRequest, NextResponse } from "next/server";

// Force dynamic rendering
export const dynamic = "force-dynamic";
import prisma from "@/lib/db";
import { geocodePostcode, calculateDistanceToProvider } from "@/lib/geocode";
import { rankProviders, getCqcRatingScore, type PaymentMode } from "@/lib/ranking";
import { searchParamsSchema } from "@/lib/validation";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse and validate query parameters
    const params = searchParamsSchema.parse({
      specialty: searchParams.get("specialty") || "",
      postcode: searchParams.get("postcode") || "",
      radius: searchParams.get("radius") || "25",
      mode: searchParams.get("mode") || "nhs",
      includeIndependent: searchParams.get("includeIndependent") || "true",
    });

    // Geocode user postcode
    const userLocation = await geocodePostcode(params.postcode);
    if (!userLocation) {
      return NextResponse.json(
        { error: "Postcode not found" },
        { status: 404 }
      );
    }

    // Find specialty
    const specialty = await prisma.specialty.findFirst({
      where: {
        OR: [
          { tfcCode: params.specialty },
          { id: params.specialty },
          { name: { contains: params.specialty, mode: "insensitive" } },
        ],
      },
    });

    if (!specialty) {
      return NextResponse.json(
        { error: "Specialty not found" },
        { status: 404 }
      );
    }

    // Build provider filter
    const providerFilter: Record<string, unknown> = {};
    if (params.mode === "self-pay") {
      // Self-pay mode only shows independent providers
      providerFilter.isIndependent = true;
    } else if (!params.includeIndependent) {
      // NHS mode can optionally exclude independent providers
      providerFilter.isIndependent = false;
    }

    // Query providers with wait data for this specialty
    const providersWithWaits = await prisma.provider.findMany({
      where: {
        ...providerFilter,
        waits: {
          some: {
            specialtyId: specialty.id,
          },
        },
      },
      include: {
        waits: {
          where: {
            specialtyId: specialty.id,
          },
          orderBy: {
            periodEnd: "desc",
          },
          take: 1,
        },
        cqcMappings: {
          include: {
            cqcProvider: true,
          },
        },
        selfPayPrices: {
          where: {
            specialtyId: specialty.id,
          },
        },
      },
    });

    // Transform and filter by distance
    const results = providersWithWaits
      .map((provider) => {
        const distance = calculateDistanceToProvider(
          userLocation.latitude,
          userLocation.longitude,
          provider.latitude,
          provider.longitude
        );

        const latestWait = provider.waits[0];
        const cqcMapping = provider.cqcMappings[0];
        const cqcProvider = cqcMapping?.cqcProvider;

        // Calculate min/max prices for self-pay mode
        let minGbp: number | null = null;
        let maxGbp: number | null = null;
        if (provider.selfPayPrices.length > 0) {
          minGbp = Math.min(...provider.selfPayPrices.map((p) => p.minGbp));
          maxGbp = Math.max(...provider.selfPayPrices.map((p) => p.maxGbp));
        }

        return {
          id: provider.id,
          odsCode: provider.odsCode,
          name: provider.name,
          isIndependent: provider.isIndependent,
          pctWithin18w: latestWait?.pctWithin18w ?? 0,
          totalPathways: latestWait?.totalPathways ?? 0,
          cqcRating: cqcProvider?.overallRating ?? null,
          cqcRatingScore: getCqcRatingScore(cqcProvider?.overallRating),
          distance: distance ? Math.round(distance * 10) / 10 : null,
          latitude: provider.latitude,
          longitude: provider.longitude,
          minGbp,
          maxGbp,
        };
      })
      .filter((provider) => {
        // Filter by radius
        if (provider.distance === null) return true; // Include providers without coordinates
        return provider.distance <= params.radius;
      });

    // Rank providers
    const rankedResults = rankProviders(results, params.mode as PaymentMode);

    // Return top 10 results
    const topResults = rankedResults.slice(0, 10);

    return NextResponse.json({
      results: topResults,
      specialty: {
        id: specialty.id,
        tfcCode: specialty.tfcCode,
        name: specialty.name,
      },
      userLocation: {
        postcode: params.postcode.toUpperCase().replace(/\s+/g, " "),
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      },
      searchParams: {
        radius: params.radius,
        mode: params.mode,
        includeIndependent: params.includeIndependent,
      },
      totalCount: rankedResults.length,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid parameters", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
