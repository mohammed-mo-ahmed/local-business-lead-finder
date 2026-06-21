export interface Business {
  name: string;
  category: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  linkedin: string | null;
  whatsapp: string | null;
  email: string | null;
}

export interface SearchParams {
  businessType: string;
  country: string;
  city: string;
  maxResults: number;
}

export interface SSEProgress {
  type: 'progress';
  step: 'maps_scraping' | 'filtering' | 'social_search' | 'generating_files';
  current?: number;
  total?: number;
  business?: string;
  message: string;
}

export interface SSEComplete {
  type: 'complete';
  results: Business[];
  csvContent: string;
  excelBase64: string;
}

export interface SSEError {
  type: 'error';
  message: string;
}

export type SSEEvent = SSEProgress | SSEComplete | SSEError;
