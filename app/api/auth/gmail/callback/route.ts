import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  let appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (appUrl && !appUrl.startsWith('http')) {
    appUrl = `https://${appUrl}`;
  }
  const redirectUri = `${appUrl}/api/auth/gmail/callback`;

  // HTML response helper to send data back to popup opener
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
    `, {
      headers: { 'Content-Type': 'text/html' }
    });
  };

  if (error) {
    return sendToOpener({ type: 'gmail_error', error });
  }

  if (!code) {
    return sendToOpener({ type: 'gmail_error', error: 'No authorization code provided' });
  }

  if (!clientId || !clientSecret) {
    return sendToOpener({ type: 'gmail_error', error: 'Missing OAuth credentials on server' });
  }

  try {
    // 1. Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
      throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange token');
    }

    const accessToken = tokenData.access_token;

    // 2. Fetch latest emails using Gmail API
    const messagesResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const messagesData = await messagesResponse.json();
    if (!messagesResponse.ok) {
      throw new Error(messagesData.error?.message || 'Failed to fetch messages list');
    }

    const messages = messagesData.messages || [];
    
    // 3. Fetch details for each email
    const emailDetails = await Promise.all(
      messages.map(async (msg: any) => {
        const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const detailData = await detailRes.json();
        
        const headers = detailData.payload?.headers || [];
        const subject = headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
        const from = headers.find((h: any) => h.name === 'From')?.value || 'Unknown';
        const date = headers.find((h: any) => h.name === 'Date')?.value || '';
        
        return {
          id: detailData.id,
          subject,
          from: from.replace(/<.*>/, '').trim(),
          date: new Date(date).toLocaleDateString(),
          preview: detailData.snippet || '',
        };
      })
    );

    return sendToOpener({ type: 'gmail_success', emails: emailDetails });
  } catch (err: any) {
    console.error('Gmail OAuth Error:', err);
    return sendToOpener({ type: 'gmail_error', error: err.message });
  }
}
