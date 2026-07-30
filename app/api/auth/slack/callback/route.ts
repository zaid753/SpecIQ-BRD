import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const clientId = process.env.SLACK_CLIENT_ID;
  const clientSecret = process.env.SLACK_CLIENT_SECRET;
  let appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (appUrl && !appUrl.startsWith('http')) {
    appUrl = `https://${appUrl}`;
  }
  const redirectUri = `${appUrl}/api/auth/slack/callback`;

  const sendToOpener = (payload: any) => {
    return new NextResponse(`
      <html>
        <head><title>Authentication Complete</title></head>
        <body>
          <script>
            window.opener.postMessage(${JSON.stringify(payload)}, '*');
            window.close();
          </script>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  };

  if (error) {
    return sendToOpener({ type: 'slack_error', error });
  }

  if (!code) {
    return sendToOpener({ type: 'slack_error', error: 'No authorization code provided' });
  }

  if (!clientId || !clientSecret) {
    return sendToOpener({ type: 'slack_error', error: 'Missing Slack OAuth credentials on server' });
  }

  try {
    // 1. Exchange code for access token
    const tokenResponse = await fetch('https://slack.com/api/oauth.v2.access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.ok) {
      throw new Error(tokenData.error || 'Failed to exchange Slack token');
    }

    const accessToken = tokenData.authed_user?.access_token || tokenData.access_token;

    // 2. Fetch user's channels
    const channelsResponse = await fetch('https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=5', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const channelsData = await channelsResponse.json();
    
    if (!channelsData.ok) {
      throw new Error(channelsData.error || 'Failed to fetch channels');
    }

    // 3. Fetch recent messages for each channel
    const channelsWithMessages = await Promise.all(
      (channelsData.channels || []).map(async (channel: any) => {
        const historyResponse = await fetch(`https://slack.com/api/conversations.history?channel=${channel.id}&limit=5`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const historyData = await historyResponse.json();
        const messages = historyData.messages || [];

        return {
          id: channel.id,
          name: '#' + channel.name,
          messages: messages.map((msg: any) => ({
            user: msg.user || 'Unknown User',
            text: msg.text,
            time: new Date(parseFloat(msg.ts) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          })),
        };
      })
    );

    return sendToOpener({ type: 'slack_success', channels: channelsWithMessages });
  } catch (err: any) {
    console.error('Slack OAuth Error:', err);
    return sendToOpener({ type: 'slack_error', error: err.message });
  }
}
