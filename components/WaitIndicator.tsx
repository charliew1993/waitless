interface WaitIndicatorProps {
  percentage: number;
  className?: string;
}

function getColorClass(percentage: number): string {
  if (percentage >= 80) return "text-green-600";
  if (percentage >= 60) return "text-yellow-600";
  return "text-red-600";
}

function getBackgroundClass(percentage: number): string {
  if (percentage >= 80) return "bg-green-100";
  if (percentage >= 60) return "bg-yellow-100";
  return "bg-red-100";
}

export default function WaitIndicator({
  percentage,
  className = "",
}: WaitIndicatorProps) {
  const colorClass = getColorClass(percentage);
  const bgClass = getBackgroundClass(percentage);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex-1 max-w-[100px]">
        <div className={`h-2 rounded-full ${bgClass}`}>
          <div
            className={`h-2 rounded-full ${
              percentage >= 80
                ? "bg-green-500"
                : percentage >= 60
                ? "bg-yellow-500"
                : "bg-red-500"
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
      <span className={`text-sm font-medium ${colorClass}`}>
        {percentage.toFixed(0)}%
      </span>
    </div>
  );
}
