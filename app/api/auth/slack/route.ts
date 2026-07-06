import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.SLACK_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/slack/callback`;
  
  if (!clientId) {
    return NextResponse.json({ error: 'Missing SLACK_CLIENT_ID environment variable' }, { status: 500 });
  }

  const scope = encodeURIComponent('channels:history channels:read groups:history groups:read users:read');
  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&user_scope=${scope}&redirect_uri=${redirectUri}`;

  return NextResponse.redirect(authUrl);
}
