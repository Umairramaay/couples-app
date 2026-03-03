import { useState, useRef, useEffect } from 'react';
import type { CountryCode } from '../types/auth';

interface CountrySelectorProps {
  countryCodes?: { country_codes: CountryCode[] };
  selectedCode: string;
  onSelect: (code: string) => void;
  isLoading?: boolean;
  error?: string;
}

export function CountrySelector({
  countryCodes,
  selectedCode,
  onSelect,
  isLoading = false,
  error,
}: CountrySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCodes, setFilteredCodes] = useState<CountryCode[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedCountry = countryCodes?.country_codes.find(
    (c) => c.code === selectedCode
  );

  useEffect(() => {
    if (!countryCodes?.country_codes) {
      setFilteredCodes([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    if (!query) {
      setFilteredCodes(countryCodes.country_codes);
      return;
    }

    const filtered = countryCodes.country_codes.filter((country) => {
      const codeMatch = country.code.toLowerCase().includes(query);
      const countriesMatch = country.countries.some((c) =>
        c.toLowerCase().includes(query)
      );
      return codeMatch || countriesMatch;
    });

    setFilteredCodes(filtered);
  }, [searchQuery, countryCodes]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  const handleSelect = (code: string) => {
    onSelect(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`w-full px-4 py-2 bg-gray-700 text-white rounded border text-left flex items-center justify-between ${
          error ? 'border-red-500' : 'border-gray-600'
        } focus:border-blue-500 focus:outline-none transition disabled:opacity-50`}
      >
        <span className="text-sm">
          {isLoading
            ? 'Loading...'
            : selectedCountry
              ? `${selectedCountry.code}`
              : 'Select country'}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-700 border border-gray-600 rounded shadow-lg z-10">
          <input
            type="text"
            placeholder="Search country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 bg-gray-600 text-white placeholder-gray-400 border-b border-gray-500 focus:outline-none focus:bg-gray-500 rounded-t"
            autoFocus
          />
          <ul className="max-h-64 overflow-y-auto">
            {filteredCodes.length === 0 ? (
              <li className="px-4 py-2 text-gray-400 text-sm">No countries found</li>
            ) : (
              filteredCodes.map((country) => (
                <li key={country.code}>
                  <button
                    type="button"
                    onClick={() => handleSelect(country.code)}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-600 flex flex-col ${
                      selectedCode === country.code ? 'bg-blue-600' : ''
                    }`}
                  >
                    <span className="font-semibold">{country.code}</span>
                    <span className="text-gray-300 text-xs">
                      {country.countries.join(', ')}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {error && (
        <p className="text-red-400 text-sm mt-1">{error}</p>
      )}
    </div>
  );
}
