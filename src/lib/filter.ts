export function hasRealWebsite(website: string | null | undefined): boolean {
  if (!website || !website.trim()) return false;

  const cleaned = website.trim().toLowerCase().replace(/\/+$/, '');

  const googleInternalPatterns = [
    'google.com/maps',
    'maps.google.com',
    'google.com/search',
    'google.com/booking',
    'google.com/menu',
    'google.com/order',
    'google.com/place',
    'google.com/local',
    'google.com/shopping',
    'search.google.com',
  ];

  if (googleInternalPatterns.some(p => cleaned.includes(p))) return false;

  const validDomain = /^(https?:\/\/)?(www\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?\.(com|net|org|io|co|uk|us|ca|de|fr|au|jp|nl|eu|app|info|biz|me|tv|cc|xyz|online|site|store|tech)\b/i;
  return validDomain.test(cleaned);
}
