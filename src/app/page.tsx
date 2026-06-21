'use client';

import { useState, useRef, useCallback } from 'react';
import type { SearchParams, Business, SSEProgress, SSEComplete, SSEError } from '@/lib/types';
import SearchForm from '@/components/SearchForm';
import ProgressBar from '@/components/ProgressBar';
import ResultsTable from '@/components/ResultsTable';
import ExportButtons from '@/components/ExportButtons';

export default function Home() {
  const [results, setResults] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<SSEProgress | null>(null);
  const [excelBase64, setExcelBase64] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleSearch = useCallback(async (params: SearchParams) => {
    setError(null);
    setResults([]);
    setExcelBase64(null);
    setProgress(null);
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Search request failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (!data) continue;

          try {
            const event = JSON.parse(data);

            switch (event.type) {
              case 'progress':
                setProgress(event as SSEProgress);
                break;
              case 'complete': {
                const complete = event as SSEComplete;
                setResults(complete.results);
                setExcelBase64(complete.excelBase64);
                setIsLoading(false);
                setProgress(null);
                break;
              }
              case 'error': {
                const err = event as SSEError;
                setError(err.message);
                setIsLoading(false);
                setProgress(null);
                break;
              }
            }
          } catch {
            // skip malformed JSON
          }
        }
      }

      setIsLoading(false);
      setProgress(null);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'An unexpected error occurred');
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Local Business Lead Finder</h1>
        <p className="text-gray-600 mt-2">
          Find businesses without websites &mdash; collect social media and contact info
        </p>
      </header>

      <SearchForm onSearch={handleSearch} isLoading={isLoading} />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {isLoading && <ProgressBar progress={progress} />}

      {results.length > 0 && (
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Results</h2>
          <ExportButtons results={results} excelBase64={excelBase64} />
        </div>
      )}

      <ResultsTable results={results} />
    </main>
  );
}
