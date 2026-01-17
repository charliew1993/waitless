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

interface ResultCardProps {
  provider: ProviderResult;
  rank: number;
  showPrices: boolean;
}

// Estimate average wait in weeks based on percentage within 18 weeks
function estimateWaitWeeks(pctWithin18w: number): string {
  const estimated = Math.round(22 - (pctWithin18w / 100) * 14);
  return `~${Math.max(4, Math.min(estimated, 30))} weeks`;
}

export default function ResultCard({
  provider,
  rank,
  showPrices,
}: ResultCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-blue-600 rounded-full">
            {rank}
          </span>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">
              {provider.name}
            </h3>
            <p className="text-xs text-gray-500">
              {provider.isIndependent ? "Independent" : "NHS Trust"}
            </p>
          </div>
        </div>
        {provider.distance !== null && (
          <span className="text-sm text-gray-600">
            {provider.distance.toFixed(1)} mi
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Est. Wait</span>
          <span className="text-sm font-semibold text-gray-900">
            {estimateWaitWeeks(provider.pctWithin18w)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Within 18 weeks</span>
          <WaitIndicator percentage={provider.pctWithin18w} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">CQC Rating</span>
          <CqcBadge rating={provider.cqcRating} />
        </div>

        {showPrices && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Self-pay Price</span>
            <PriceBadge minGbp={provider.minGbp} maxGbp={provider.maxGbp} />
          </div>
        )}
      </div>
    </div>
  );
}
