import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

export async function getSheetsClient() {
  const credentialsJson = process.env.GOOGLE_SERVICE_ACCOUNT;
  if (!credentialsJson) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT environment variable is not defined. Please add your service account JSON in the settings menu.');
  }

  const credentials = JSON.parse(credentialsJson);
  const auth = new JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

export function extractSheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

export async function initializeSheet(spreadsheetId: string) {
  const sheets = await getSheetsClient();
  
  // Get existing sheets
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const existingSheets = spreadsheet.data.sheets?.map(s => s.properties?.title) || [];

  const requiredSheets = ['Users', 'Courses', 'LoginAudit'];
  
  for (const sheetName of requiredSheets) {
    if (!existingSheets.includes(sheetName)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [{
            addSheet: {
              properties: { title: sheetName }
            }
          }]
        }
      });

      // Add Headers
      let headers: string[] = [];
      if (sheetName === 'Users') headers = ['ID', 'Username', 'Name', 'Email', 'Role', 'Created At'];
      if (sheetName === 'Courses') headers = ['ID', 'Title', 'Category', 'Description', 'Lessons Count'];
      if (sheetName === 'LoginAudit') headers = ['Timestamp', 'Username', 'Type', 'Status'];

      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        requestBody: { values: [headers] }
      });
    }
  }
}
