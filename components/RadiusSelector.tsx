"use client";

interface RadiusSelectorProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}

const RADIUS_OPTIONS = [10, 25, 50, 100];

export default function RadiusSelector({
  value,
  onChange,
  className = "",
}: RadiusSelectorProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Search Radius (miles)
      </label>
      <div className="flex gap-2">
        {RADIUS_OPTIONS.map((radius) => (
          <button
            key={radius}
            type="button"
            onClick={() => onChange(radius)}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
              value === radius
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {radius} mi
          </button>
        ))}
      </div>
    </div>
  );
}
