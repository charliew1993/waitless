"use client";

type PaymentMode = "nhs" | "self-pay";

interface PaymentModeToggleProps {
  value: PaymentMode;
  onChange: (value: PaymentMode) => void;
  className?: string;
}

export default function PaymentModeToggle({
  value,
  onChange,
  className = "",
}: PaymentModeToggleProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Payment Type
      </label>
      <div className="flex rounded-lg border border-gray-300 overflow-hidden">
        <button
          type="button"
          onClick={() => onChange("nhs")}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            value === "nhs"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-50"
          }`}
        >
          NHS
        </button>
        <button
          type="button"
          onClick={() => onChange("self-pay")}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            value === "self-pay"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-50"
          }`}
        >
          Self-Pay
        </button>
      </div>
    </div>
  );
}
