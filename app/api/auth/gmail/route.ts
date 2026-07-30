import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.GMAIL_CLIENT_ID;
  let appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (appUrl && !appUrl.startsWith('http')) {
    appUrl = `https://${appUrl}`;
  }
  const redirectUri = `${appUrl}/api/auth/gmail/callback`;
  
  if (!clientId) {
    return NextResponse.json({ error: 'Missing GMAIL_CLIENT_ID environment variable' }, { status: 500 });
  }

  const scope = encodeURIComponent('https://www.googleapis.com/auth/gmail.readonly');
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

  return NextResponse.redirect(authUrl);
}
