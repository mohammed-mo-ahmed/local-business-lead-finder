import ExcelJS from 'exceljs';
import type { Business } from '../types';

export async function generateExcel(results: Business[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Local Business Lead Finder';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Leads');

  const headerStyle: Partial<ExcelJS.Style> = {
    font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003366' } },
    alignment: { vertical: 'middle', horizontal: 'left' },
    border: {
      top: { style: 'thin', color: { argb: 'FF999999' } },
      left: { style: 'thin', color: { argb: 'FF999999' } },
      bottom: { style: 'thin', color: { argb: 'FF999999' } },
      right: { style: 'thin', color: { argb: 'FF999999' } },
    },
  };

  const rowStyle: Partial<ExcelJS.Style> = {
    border: {
      top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      right: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    },
  };

  const altFill: ExcelJS.Fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF2F2F2' },
  };

  const columns = [
    { header: 'Business Name', key: 'name', width: 35 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Address', key: 'address', width: 40 },
    { header: 'Phone', key: 'phone', width: 20 },
    { header: 'Instagram', key: 'instagram', width: 30 },
    { header: 'Facebook', key: 'facebook', width: 30 },
    { header: 'TikTok', key: 'tiktok', width: 30 },
    { header: 'LinkedIn', key: 'linkedin', width: 30 },
    { header: 'WhatsApp', key: 'whatsapp', width: 30 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Google Maps URL', key: 'mapsUrl', width: 40 },
  ];

  sheet.columns = columns;

  const headerRow = sheet.getRow(1);
  headerRow.height = 24;
  columns.forEach((col, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = col.header;
    cell.style = headerStyle;
  });

  results.forEach((biz, idx) => {
    const rowIdx = idx + 2;
    const row = sheet.getRow(rowIdx);
    row.height = 20;

    const values = [
      biz.name, biz.category, biz.address, biz.phone,
      biz.instagram, biz.facebook, biz.tiktok, biz.linkedin,
      biz.whatsapp, biz.email, biz.mapsUrl,
    ];

    values.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val ?? '';
      cell.style = { ...rowStyle };

      if (colIdx === 3 && val) {
        cell.numFmt = '@';
      }

      if (idx % 2 === 1) {
        cell.fill = altFill;
      }
    });
  });

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: results.length + 1, column: columns.length },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
