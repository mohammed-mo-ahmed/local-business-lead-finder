'use client';

import type { SSEProgress } from '@/lib/types';

interface Props {
  progress: SSEProgress | null;
}

const STEP_LABELS: Record<string, string> = {
  maps_scraping: 'Searching Google Maps',
  filtering: 'Filtering results',
  social_search: 'Searching social media',
  generating_files: 'Generating files',
};

export default function ProgressBar({ progress }: Props) {
  if (!progress) return null;

  const { step, current, total, message } = progress;
  const label = STEP_LABELS[step] || step;
  const hasProgress = current !== undefined && total !== undefined && total > 0;
  const pct = hasProgress ? Math.round((current / total) * 100) : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          {hasProgress ? `${label}... ${current}/${total}` : `${label}...`}
        </span>
        {hasProgress && (
          <span className="text-sm font-semibold text-blue-600">{pct}%</span>
        )}
      </div>

      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            hasProgress ? 'bg-blue-600' : 'bg-blue-400 animate-pulse'
          }`}
          style={{ width: hasProgress ? `${pct}%` : '100%' }}
        />
      </div>

      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}
