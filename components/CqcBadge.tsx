interface CqcBadgeProps {
  rating: string | null;
  className?: string;
}

const ratingColors: Record<string, string> = {
  Outstanding: "bg-green-100 text-green-800 border-green-200",
  Good: "bg-blue-100 text-blue-800 border-blue-200",
  "Requires Improvement": "bg-yellow-100 text-yellow-800 border-yellow-200",
  Inadequate: "bg-red-100 text-red-800 border-red-200",
};

export default function CqcBadge({ rating, className = "" }: CqcBadgeProps) {
  if (!rating) {
    return (
      <span
        className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded border bg-gray-100 text-gray-600 border-gray-200 ${className}`}
      >
        Not Rated
      </span>
    );
  }

  const colorClass = ratingColors[rating] || "bg-gray-100 text-gray-600 border-gray-200";

  return (
    <span
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded border ${colorClass} ${className}`}
      title={`CQC Rating: ${rating}`}
    >
      {rating}
    </span>
  );
}
