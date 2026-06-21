'use client';

import { useState } from 'react';
import { BUSINESS_TYPES, COUNTRIES, COUNTRIES_LIST } from '@/lib/config';
import type { SearchParams } from '@/lib/types';

interface Props {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSearch, isLoading }: Props) {
  const [businessType, setBusinessType] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [maxResults, setMaxResults] = useState(20);

  const cities = country ? COUNTRIES[country] || [] : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessType || !country || !city) return;
    onSearch({ businessType, country, city, maxResults });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-5">
      <h2 className="text-xl font-semibold text-gray-800">Search Criteria</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-1">
            Business Type
          </label>
          <select
            id="businessType"
            value={businessType}
            onChange={e => setBusinessType(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select business type</option>
            {BUSINESS_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
            Country
          </label>
          <select
            id="country"
            value={country}
            onChange={e => { setCountry(e.target.value); setCity(''); }}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select country</option>
            {COUNTRIES_LIST.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
            City
          </label>
          <select
            id="city"
            value={city}
            onChange={e => setCity(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
            disabled={!country}
          >
            <option value="">Select city</option>
            {cities.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="maxResults" className="block text-sm font-medium text-gray-700 mb-1">
            Max Results: <span className="font-bold text-blue-600">{maxResults}</span>
          </label>
          <input
            id="maxResults"
            type="range"
            min={10}
            max={50}
            step={5}
            value={maxResults}
            onChange={e => setMaxResults(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>10</span>
            <span>50</span>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !businessType || !country || !city}
        className="w-full md:w-auto px-8 py-2.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Searching...
          </>
        ) : (
          'Search'
        )}
      </button>
    </form>
  );
}
