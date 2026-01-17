"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SpecialtySelect from "./SpecialtySelect";
import PostcodeInput from "./PostcodeInput";
import RadiusSelector from "./RadiusSelector";
import PaymentModeToggle from "./PaymentModeToggle";
import ProviderTypeToggle from "./ProviderTypeToggle";
import { isValidPostcode } from "@/lib/validation";

type PaymentMode = "nhs" | "self-pay";

interface SearchFormProps {
  initialValues?: {
    specialty: string;
    postcode: string;
    radius: number;
    mode: PaymentMode;
    includeIndependent: boolean;
  };
}

export default function SearchForm({ initialValues }: SearchFormProps) {
  const router = useRouter();
  const [specialty, setSpecialty] = useState(initialValues?.specialty || "");
  const [postcode, setPostcode] = useState(initialValues?.postcode || "");
  const [radius, setRadius] = useState(initialValues?.radius || 25);
  const [mode, setMode] = useState<PaymentMode>(initialValues?.mode || "nhs");
  const [includeIndependent, setIncludeIndependent] = useState(
    initialValues?.includeIndependent ?? true
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate inputs
    if (!specialty) {
      setError("Please select a specialty");
      return;
    }

    if (!postcode) {
      setError("Please enter your postcode");
      return;
    }

    if (!isValidPostcode(postcode)) {
      setError("Please enter a valid UK postcode");
      return;
    }

    setIsSubmitting(true);

    // Build query string and navigate to results
    const params = new URLSearchParams({
      specialty,
      postcode: postcode.replace(/\s+/g, "").toUpperCase(),
      radius: radius.toString(),
      mode,
      includeIndependent: includeIndependent.toString(),
    });

    router.push(`/results?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <SpecialtySelect value={specialty} onChange={setSpecialty} />

      <PostcodeInput value={postcode} onChange={setPostcode} />

      <RadiusSelector value={radius} onChange={setRadius} />

      <PaymentModeToggle value={mode} onChange={setMode} />

      <ProviderTypeToggle
        includeIndependent={includeIndependent}
        onChange={setIncludeIndependent}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-6 py-3 text-white bg-blue-600 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? "Searching..." : "Search Providers"}
      </button>
    </form>
  );
}
