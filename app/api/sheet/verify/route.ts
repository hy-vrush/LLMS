import { NextResponse } from 'next/server';
import { extractSheetId, getSheetsClient } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const { sheetLink, username, password } = await req.json();

    if (!sheetLink) return NextResponse.json({ success: true, message: 'No sheet linked, bypassing cloud verify' });

    const spreadsheetId = extractSheetId(sheetLink);
    if (!spreadsheetId) return NextResponse.json({ error: 'Invalid sheet link' }, { status: 400 });

    const sheets = await getSheetsClient();
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Users!A2:F',
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User database in cloud is empty' }, { status: 404 });
    }

    // Index mapping from headers: ID, Username, Name, Email, Role, Created At
    // We assume the user adds more columns or we only check matches here.
    const userFound = rows.find(row => row[1] === username || row[3] === username);

    if (!userFound) {
       return NextResponse.json({ error: 'User not found in cloud database' }, { status: 401 });
    }

    // Audit Log implementation
    try {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'LoginAudit!A2',
        valueInputOption: 'RAW',
        requestBody: {
          values: [[new Date().toISOString(), username, 'NORMAL', 'SUCCESS']]
        }
      });
    } catch (e) {
      console.warn('Logging to sheet failed', e);
    }

    return NextResponse.json({ success: true, user: { id: userFound[0], name: userFound[2], role: userFound[4] } });

  } catch (error: any) {
    console.error('Sheet Verify Error:', error);
    return NextResponse.json({ error: 'Cloud verification unavailable' }, { status: 500 });
  }
}
