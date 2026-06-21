'use client';

import { useState, useMemo } from 'react';
import type { Business } from '@/lib/types';

interface Props {
  results: Business[];
}

type SortKey = keyof Business;
type SortDir = 'asc' | 'desc';

const SOCIAL_COLUMNS: (keyof Business)[] = ['instagram', 'facebook', 'tiktok', 'linkedin'];
const CONTACT_COLUMNS: (keyof Business)[] = ['whatsapp', 'email'];

export default function ResultsTable({ results }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = useMemo(() => {
    const copy = [...results];
    copy.sort((a, b) => {
      const aVal = (a[sortKey] ?? '').toString().toLowerCase();
      const bVal = (b[sortKey] ?? '').toString().toLowerCase();
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [results, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (column !== sortKey) return <span className="text-gray-300 ml-1">&#8597;</span>;
    return <span className="text-blue-600 ml-1">{sortDir === 'asc' ? '&#8593;' : '&#8595;'}</span>;
  };

  const renderLink = (url: string | null) => {
    if (!url) return <span className="text-gray-400">&mdash;</span>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate block max-w-[200px]">
        {url}
      </a>
    );
  };

  const Th = ({ column, label }: { column: SortKey; label: string }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:text-blue-600 select-none whitespace-nowrap"
      onClick={() => toggleSort(column)}
    >
      {label} <SortIcon column={column} />
    </th>
  );

  if (results.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <p className="text-gray-500 text-lg">No results yet. Run a search to find leads.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <Th column="name" label="Business Name" />
            <Th column="category" label="Category" />
            <Th column="address" label="Address" />
            <Th column="phone" label="Phone" />
            <Th column="instagram" label="Instagram" />
            <Th column="facebook" label="Facebook" />
            <Th column="tiktok" label="TikTok" />
            <Th column="linkedin" label="LinkedIn" />
            <Th column="whatsapp" label="WhatsApp" />
            <Th column="email" label="Email" />
            <Th column="mapsUrl" label="Maps URL" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map((biz, idx) => (
            <tr key={idx} className="hover:bg-blue-50 transition-colors">
              <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{biz.name}</td>
              <td className="px-4 py-3 text-gray-600">{biz.category || '\u2014'}</td>
              <td className="px-4 py-3 text-gray-600 max-w-[250px] truncate">{biz.address || '\u2014'}</td>
              <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{biz.phone || '\u2014'}</td>
              {SOCIAL_COLUMNS.map(col => (
                <td key={col} className="px-4 py-3">{renderLink(biz[col] as string | null)}</td>
              ))}
              {CONTACT_COLUMNS.map(col => (
                <td key={col} className="px-4 py-3 text-gray-600 max-w-[200px] truncate">
                  {col === 'email'
                    ? (biz.email || '\u2014')
                    : renderLink(biz.whatsapp)}
                </td>
              ))}
              <td className="px-4 py-3">{renderLink(biz.mapsUrl)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
        {results.length} lead{results.length !== 1 ? 's' : ''} found
      </div>
    </div>
  );
}
