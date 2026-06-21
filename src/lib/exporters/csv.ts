import type { Business } from '../types';

function escapeCSV(value: string | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCSV(results: Business[]): string {
  const headers = [
    'Business Name',
    'Category',
    'Address',
    'Phone',
    'Instagram',
    'Facebook',
    'TikTok',
    'LinkedIn',
    'WhatsApp',
    'Email',
    'Google Maps URL',
  ];

  const rows = results.map(biz => [
    escapeCSV(biz.name),
    escapeCSV(biz.category),
    escapeCSV(biz.address),
    escapeCSV(biz.phone),
    escapeCSV(biz.instagram),
    escapeCSV(biz.facebook),
    escapeCSV(biz.tiktok),
    escapeCSV(biz.linkedin),
    escapeCSV(biz.whatsapp),
    escapeCSV(biz.email),
    escapeCSV(biz.mapsUrl),
  ].join(','));

  return [headers.join(','), ...rows].join('\r\n');
}
