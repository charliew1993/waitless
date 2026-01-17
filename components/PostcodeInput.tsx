"use client";

import { useState, useEffect } from "react";
import { isValidPostcode } from "@/lib/validation";

interface PostcodeInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function PostcodeInput({
  value,
  onChange,
  className = "",
}: PostcodeInputProps) {
  const [isTouched, setIsTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isTouched && value) {
      if (!isValidPostcode(value)) {
        setError("Please enter a valid UK postcode");
      } else {
        setError(null);
      }
    } else {
      setError(null);
    }
  }, [value, isTouched]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase();
    onChange(newValue);
  };

  return (
    <div className={className}>
      <label
        htmlFor="postcode"
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        Your Postcode
      </label>
      <input
        type="text"
        id="postcode"
        value={value}
        onChange={handleChange}
        onBlur={() => setIsTouched(true)}
        placeholder="e.g. SW1A 1AA"
        className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
        autoComplete="postal-code"
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
