"use client";

import { useState, useMemo } from "react";
import CqcBadge from "./CqcBadge";
import WaitIndicator from "./WaitIndicator";
import PriceBadge from "./PriceBadge";

interface ProviderResult {
  id: string;
  odsCode: string;
  name: string;
  isIndependent: boolean;
  pctWithin18w: number;
  totalPathways: number;
  cqcRating: string | null;
  distance: number | null;
  minGbp: number | null;
  maxGbp: number | null;
}

interface ResultsTableProps {
  results: ProviderResult[];
  showPrices: boolean;
}

type SortColumn = "name" | "wait" | "pct" | "cqc" | "price" | "distance";
type SortDirection = "asc" | "desc";

const CQC_ORDER: Record<string, number> = {
  Outstanding: 4,
  Good: 3,
  "Requires Improvement": 2,
  Inadequate: 1,
};

function getCqcScore(rating: string | null): number {
  if (!rating) return 0;
  return CQC_ORDER[rating] ?? 0;
}

// Estimate average wait in weeks based on percentage within 18 weeks
function estimateWaitWeeks(pctWithin18w: number): string {
  const estimated = Math.round(22 - (pctWithin18w / 100) * 14);
  return `~${Math.max(4, Math.min(estimated, 30))} weeks`;
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  return (
    <span className={`ml-1 inline-block ${active ? "text-blue-600" : "text-gray-400"}`}>
      {direction === "asc" ? "▲" : "▼"}
    </span>
  );
}

export default function ResultsTable({
  results,
  showPrices,
}: ResultsTableProps) {
  const [sortColumn, setSortColumn] = useState<SortColumn>("pct");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      // Default sort directions
      if (column === "wait" || column === "distance" || column === "price") {
        setSortDirection("asc"); // Lower is better
      } else {
        setSortDirection("desc"); // Higher is better
      }
    }
  };

  const sortedResults = useMemo(() => {
    const sorted = [...results].sort((a, b) => {
      let comparison = 0;

      switch (sortColumn) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "wait":
        case "pct":
          comparison = a.pctWithin18w - b.pctWithin18w;
          break;
        case "cqc":
          comparison = getCqcScore(a.cqcRating) - getCqcScore(b.cqcRating);
          break;
        case "price":
          const aPrice = a.minGbp ?? Infinity;
          const bPrice = b.minGbp ?? Infinity;
          comparison = aPrice - bPrice;
          break;
        case "distance":
          const aDist = a.distance ?? Infinity;
          const bDist = b.distance ?? Infinity;
          comparison = aDist - bDist;
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return sorted;
  }, [results, sortColumn, sortDirection]);

  if (results.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-500">No providers found matching your criteria.</p>
      </div>
    );
  }

  const headerClass = "px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none";

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                #
              </th>
              <th
                className={headerClass}
                onClick={() => handleSort("name")}
              >
                Provider
                <SortIcon active={sortColumn === "name"} direction={sortDirection} />
              </th>
              <th
                className={headerClass}
                onClick={() => handleSort("wait")}
              >
                Est. Wait
                <SortIcon active={sortColumn === "wait"} direction={sortDirection} />
              </th>
              <th
                className={headerClass}
                onClick={() => handleSort("pct")}
              >
                Within 18 Weeks
                <SortIcon active={sortColumn === "pct"} direction={sortDirection} />
              </th>
              <th
                className={headerClass}
                onClick={() => handleSort("cqc")}
              >
                CQC Rating
                <SortIcon active={sortColumn === "cqc"} direction={sortDirection} />
              </th>
              {showPrices && (
                <th
                  className={headerClass}
                  onClick={() => handleSort("price")}
                >
                  Self-pay Price
                  <SortIcon active={sortColumn === "price"} direction={sortDirection} />
                </th>
              )}
              <th
                className={headerClass}
                onClick={() => handleSort("distance")}
              >
                Distance
                <SortIcon active={sortColumn === "distance"} direction={sortDirection} />
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedResults.map((provider, index) => (
              <tr
                key={provider.id}
                className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-blue-600 rounded-full">
                    {index + 1}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {provider.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {provider.isIndependent ? "Independent" : "NHS Trust"}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className="text-sm font-semibold text-gray-900">
                    {estimateWaitWeeks(provider.pctWithin18w)}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <WaitIndicator percentage={provider.pctWithin18w} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <CqcBadge rating={provider.cqcRating} />
                </td>
                {showPrices && (
                  <td className="px-4 py-4 whitespace-nowrap">
                    <PriceBadge minGbp={provider.minGbp} maxGbp={provider.maxGbp} />
                  </td>
                )}
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                  {provider.distance !== null
                    ? `${provider.distance.toFixed(1)} mi`
                    : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
