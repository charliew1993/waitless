"use client";

import { useState, useEffect } from "react";

interface Specialty {
  id: string;
  tfcCode: string;
  name: string;
}

interface SpecialtySelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SpecialtySelect({
  value,
  onChange,
  className = "",
}: SpecialtySelectProps) {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    async function fetchSpecialties() {
      try {
        const response = await fetch("/api/specialties");
        if (!response.ok) throw new Error("Failed to fetch specialties");
        const data = await response.json();
        setSpecialties(data.specialties);
      } catch (err) {
        setError("Failed to load specialties");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSpecialties();
  }, []);

  const filteredSpecialties = specialties.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedSpecialty = specialties.find((s) => s.tfcCode === value);

  if (error) {
    return (
      <div className={`text-red-500 text-sm ${className}`}>{error}</div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Specialty
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isLoading}
          className="w-full px-4 py-2 text-left bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
        >
          {isLoading ? (
            <span className="text-gray-400">Loading...</span>
          ) : selectedSpecialty ? (
            selectedSpecialty.name
          ) : (
            <span className="text-gray-400">Select a specialty...</span>
          )}
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
            <div className="p-2">
              <input
                type="text"
                placeholder="Search specialties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <ul className="max-h-60 overflow-auto">
              {filteredSpecialties.map((specialty) => (
                <li key={specialty.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(specialty.tfcCode);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className={`w-full px-4 py-2 text-left hover:bg-blue-50 ${
                      value === specialty.tfcCode
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    {specialty.name}
                  </button>
                </li>
              ))}
              {filteredSpecialties.length === 0 && (
                <li className="px-4 py-2 text-gray-500 text-center">
                  No specialties found
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
