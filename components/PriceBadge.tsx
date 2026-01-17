interface PriceBadgeProps {
  minGbp: number | null;
  maxGbp: number | null;
  className?: string;
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PriceBadge({
  minGbp,
  maxGbp,
  className = "",
}: PriceBadgeProps) {
  if (minGbp === null || maxGbp === null) {
    return (
      <span
        className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded bg-gray-100 text-gray-600 ${className}`}
      >
        Price N/A
      </span>
    );
  }

  const priceRange =
    minGbp === maxGbp
      ? formatPrice(minGbp)
      : `${formatPrice(minGbp)} - ${formatPrice(maxGbp)}`;

  return (
    <span
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded bg-purple-100 text-purple-800 ${className}`}
      title={`Self-pay price range for this specialty`}
    >
      {priceRange}
    </span>
  );
}
