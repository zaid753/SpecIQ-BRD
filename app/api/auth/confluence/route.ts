import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.CONFLUENCE_CLIENT_ID;
  let appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (appUrl && !appUrl.startsWith('http')) {
    appUrl = `https://${appUrl}`;
  }
  const redirectUri = `${appUrl}/api/auth/confluence/callback`;
  
  if (clientId && clientId !== 'your_confluence_client_id') {
    // Real OAuth flow
    const authUrl = `https://auth.atlassian.com/authorize?audience=api.atlassian.com&client_id=${clientId}&scope=read:confluence-content.summary read:confluence-space.summary&redirect_uri=${encodeURIComponent(redirectUri)}&state=mock_state&response_type=code&prompt=consent`;
    return NextResponse.redirect(authUrl);
  }

  // Mock flow
  return NextResponse.redirect(`${redirectUri}?code=mock_confluence_code`);
}
