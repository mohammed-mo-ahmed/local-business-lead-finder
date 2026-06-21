import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json() as { filename?: string; results?: any[] };
  const { results } = body;

  if (!results || !Array.isArray(results) || results.length === 0) {
    return NextResponse.json({ error: 'No results provided' }, { status: 400 });
  }

  const filename = body.filename || 'leads.xlsx';

  if (!filename.endsWith('.xlsx')) {
    return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
  }

  const { generateExcel } = await import('@/lib/exporters/excel');
  const buffer = await generateExcel(results);
  const uint8 = new Uint8Array(buffer);

  return new NextResponse(uint8, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
