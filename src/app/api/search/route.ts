import { NextRequest } from 'next/server';
import type { SearchParams, Business, SSEProgress, SSEComplete, SSEError } from '@/lib/types';
import { scrapeGoogleMaps } from '@/lib/scrapers/googleMaps';
import { searchSocialMedia } from '@/lib/scrapers/social';
import { hasRealWebsite } from '@/lib/filter';
import { generateCSV } from '@/lib/exporters/csv';
import { generateExcel } from '@/lib/exporters/excel';

export async function POST(req: NextRequest) {
  const body: SearchParams = await req.json();

  if (!body.businessType || !body.country || !body.city || !body.maxResults) {
    return new Response(
      `data: ${JSON.stringify({ type: 'error', message: 'Missing required fields' } as SSEError)}\n\n`,
      {
        status: 400,
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
      }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: SSEProgress | SSEComplete | SSEError) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        // Phase 1: Maps scraping
        send({
          type: 'progress',
          step: 'maps_scraping',
          current: 0,
          total: body.maxResults,
          message: 'Searching Google Maps...',
        } as SSEProgress);

        const rawBusinesses = await scrapeGoogleMaps(body, (current, total) => {
          send({
            type: 'progress',
            step: 'maps_scraping',
            current,
            total,
            message: `Scraping Google Maps... ${current}/${total}`,
          } as SSEProgress);
        });

        // Phase 2: Filtering
        send({
          type: 'progress',
          step: 'filtering',
          message: 'Filtering businesses with websites...',
        } as SSEProgress);

        const filtered = rawBusinesses.filter(biz => !hasRealWebsite(biz.website));

        if (filtered.length === 0) {
          send({
            type: 'progress',
            step: 'generating_files',
            message: 'No businesses without websites found. Generating empty files...',
          } as SSEProgress);

          const emptyResults: Business[] = [];
          const csvContent = generateCSV(emptyResults);
          const excelBuffer = await generateExcel(emptyResults);
          const excelBase64 = excelBuffer.toString('base64');

          send({
            type: 'complete',
            results: emptyResults,
            csvContent,
            excelBase64,
          } as SSEComplete);

          controller.close();
          return;
        }

        // Phase 3: Social search
        send({
          type: 'progress',
          step: 'social_search',
          current: 0,
          total: filtered.length,
          message: `Searching social media for ${filtered.length} businesses...`,
        } as SSEProgress);

        const enriched = await searchSocialMedia(filtered, body.city, (current, total, name) => {
          send({
            type: 'progress',
            step: 'social_search',
            current,
            total,
            business: name,
            message: `Searching social media for ${name}... ${current}/${total}`,
          } as SSEProgress);
        });

        // Phase 4: File generation
        send({
          type: 'progress',
          step: 'generating_files',
          message: 'Generating CSV and Excel files...',
        } as SSEProgress);

        const csvContent = generateCSV(enriched);
        const excelBuffer = await generateExcel(enriched);
        const excelBase64 = excelBuffer.toString('base64');

        send({
          type: 'complete',
          results: enriched,
          csvContent,
          excelBase64,
        } as SSEComplete);

        controller.close();
      } catch (err: any) {
        send({
          type: 'error',
          message: err.message || 'An unexpected error occurred',
        } as SSEError);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
