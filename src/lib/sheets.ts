import { google } from 'googleapis';

/**
 * Returns an authenticated Google Sheets client using service account
 * credentials stored in environment variables. The environment variables
 * GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY must be provided at run-time
 * (e.g. via .env.local). For local development you can create a `.env.local`
 * file with those values.
 */
export function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  // The private key may contain literal newlines which need to be
  // unescaped when read from environment variables.
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) {
    throw new Error('Credenciales de Google incompletas');
  }
  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}