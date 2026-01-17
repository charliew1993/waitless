"use client";

interface ProviderTypeToggleProps {
  includeIndependent: boolean;
  onChange: (include: boolean) => void;
  className?: string;
}

export default function ProviderTypeToggle({
  includeIndependent,
  onChange,
  className = "",
}: ProviderTypeToggleProps) {
  return (
    <div className={className}>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={includeIndependent}
          onChange={(e) => onChange(e.target.checked)}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <span className="text-sm text-gray-700">
          Include independent/private providers
        </span>
      </label>
    </div>
  );
}
