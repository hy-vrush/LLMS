import { NextResponse } from 'next/server';
import { extractSheetId, getSheetsClient, initializeSheet } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const { sheetLink, users, courses } = await req.json();

    const spreadsheetId = extractSheetId(sheetLink);
    if (!spreadsheetId) {
      return NextResponse.json({ error: 'Invalid Google Sheet URL' }, { status: 400 });
    }

    // Ensure headers and sheets exist
    await initializeSheet(spreadsheetId);

    const sheets = await getSheetsClient();

    // Sync Users
    if (users && users.length > 0) {
      const userValues = users.map((u: any) => [u.id, u.username, u.name, u.email, u.role, u.createdAt]);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'Users!A2',
        valueInputOption: 'RAW',
        requestBody: { values: userValues }
      });
    }

    // Sync Courses
    if (courses && courses.length > 0) {
      const courseValues = courses.map((c: any) => [c.id, c.title, c.category, c.description, c.modules?.length || 0]);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'Courses!A2',
        valueInputOption: 'RAW',
        requestBody: { values: courseValues }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Sheet Sync Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to sync with Google Sheets' }, { status: 500 });
  }
}
