import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.SLACK_CLIENT_ID;
  let appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (appUrl && !appUrl.startsWith('http')) {
    appUrl = `https://${appUrl}`;
  }
  const redirectUri = `${appUrl}/api/auth/slack/callback`;
  
  if (!clientId) {
    return NextResponse.json({ error: 'Missing SLACK_CLIENT_ID environment variable' }, { status: 500 });
  }

  const scope = encodeURIComponent('channels:history channels:read groups:history groups:read users:read');
  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&user_scope=${scope}&redirect_uri=${encodeURIComponent(redirectUri)}`;

  return NextResponse.redirect(authUrl);
}
