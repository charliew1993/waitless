"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import ResultsTable from "@/components/ResultsTable";
import ResultCard from "@/components/ResultCard";
import PaymentModeToggle from "@/components/PaymentModeToggle";
import Footer from "@/components/Footer";

type PaymentMode = "nhs" | "self-pay";

interface ProviderResult {
  id: string;
  odsCode: string;
  name: string;
  isIndependent: boolean;
  pctWithin18w: number;
  totalPathways: number;
  cqcRating: string | null;
  cqcRatingScore: number;
  distance: number | null;
  latitude: number | null;
  longitude: number | null;
  minGbp: number | null;
  maxGbp: number | null;
}

interface SearchResponse {
  results: ProviderResult[];
  specialty: {
    id: string;
    tfcCode: string;
    name: string;
  };
  userLocation: {
    postcode: string;
    latitude: number;
    longitude: number;
  };
  searchParams: {
    radius: number;
    mode: PaymentMode;
    includeIndependent: boolean;
  };
  totalCount: number;
}

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<PaymentMode>(
    (searchParams.get("mode") as PaymentMode) || "nhs"
  );

  useEffect(() => {
    async function fetchResults() {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams();
      const specialty = searchParams.get("specialty");
      const postcode = searchParams.get("postcode");
      const radius = searchParams.get("radius");
      const includeIndependent = searchParams.get("includeIndependent");

      if (!specialty || !postcode) {
        setError("Missing required search parameters");
        setIsLoading(false);
        return;
      }

      params.set("specialty", specialty);
      params.set("postcode", postcode);
      params.set("radius", radius || "25");
      params.set("mode", mode);
      params.set("includeIndependent", includeIndependent || "true");

      try {
        const response = await fetch(`/api/search?${params.toString()}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to fetch results");
        }

        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchResults();
  }, [searchParams, mode]);

  const handleModeChange = (newMode: PaymentMode) => {
    setMode(newMode);
    // Update URL without full navigation
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", newMode);
    router.replace(`/results?${params.toString()}`, { scroll: false });
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md px-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              Error
            </h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Search
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              WaitLess
            </Link>
            <Link
              href="/"
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              New Search
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Search Summary */}
        <div className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {data.specialty.name}
                </h1>
                <p className="text-gray-600">
                  {data.totalCount} providers within {data.searchParams.radius} miles of{" "}
                  {data.userLocation.postcode}
                </p>
              </div>
              <PaymentModeToggle value={mode} onChange={handleModeChange} />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="max-w-6xl mx-auto px-4 py-6">
          {data.results.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-500">
                No providers found matching your criteria.
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-4 py-2 mt-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Modify Search
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <ResultsTable
                  results={data.results}
                  showPrices={mode === "self-pay"}
                />
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {data.results.map((provider, index) => (
                  <ResultCard
                    key={provider.id}
                    provider={provider}
                    rank={index + 1}
                    showPrices={mode === "self-pay"}
                  />
                ))}
              </div>

              {/* Legend */}
              <div className="mt-8 p-4 bg-white rounded-lg shadow-sm">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Understanding the Results
                </h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <strong>Within 18 Weeks:</strong> Percentage of patients
                    seen within the NHS target of 18 weeks from referral.
                  </div>
                  <div>
                    <strong>CQC Rating:</strong> Care Quality Commission
                    inspection rating (Outstanding, Good, Requires Improvement,
                    Inadequate).
                  </div>
                  <div>
                    <strong>Distance:</strong> Approximate distance from your
                    postcode to the provider.
                  </div>
                  <div>
                    <strong>Pathways:</strong> Total number of patient pathways
                    being tracked for this specialty.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ResultsContent />
    </Suspense>
  );
}
