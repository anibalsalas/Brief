import { NextResponse } from 'next/server';
import { briefSchema } from '@/components/discovery-brief/schema';
import { getSheetsClient } from '@/lib/sheets';

/**
 * Recursively flatten a nested object into a single-level record whose keys
 * represent the original path (`a.b.c`) and whose values are primitive
 * strings. Arrays are stringified as JSON so they can be stored in a
 * spreadsheet cell. Nullish values are converted to empty strings.
 */
function flatten(
  obj: any,
  prefix = '',
  out: Record<string, any> = {}
): Record<string, any> {
  Object.entries(obj ?? {}).forEach(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      out[key] = JSON.stringify(v);
    } else if (v && typeof v === 'object') {
      flatten(v, key, out);
    } else {
      out[key] = v ?? '';
    }
  });
  return out;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = briefSchema.parse(body);
    const sheetId = process.env.GOOGLE_SHEETS_ID;
    if (!sheetId) throw new Error('Falta GOOGLE_SHEETS_ID');
    const sheets = getSheetsClient();
    // Flatten the parsed object and include a timestamp
    const rowObject = flatten({ submittedAt: new Date().toISOString(), ...parsed });
    // Define the fixed order of columns based on keys
    const headers = Object.keys(rowObject);
    const row = headers.map((h) => String(rowObject[h] ?? ''));
    // Append the row into the sheet named 'Respuestas'. You can change the
    // sheet/tab name by editing the range. The A1 notation specifies
    // starting cell—set to A1 so that appending always adds new rows.
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: 'Respuestas!A1',
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [row] },
    });
    return NextResponse.json({ ok: true, headersUsed: headers.length });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message ?? 'Error' },
      { status: 400 }
    );
  }
}