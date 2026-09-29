import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const error = searchParams.get('error');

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
    return sendToOpener({ type: 'confluence_error', error });
  }

  // Simulated Confluence Data
  const mockPages = [
    { id: '1', title: 'Q3 Product Roadmap', space: 'Product Management', excerpt: 'Overview of the upcoming features for Q3, including the new reporting dashboard and API limits.' },
    { id: '2', title: 'Architecture Decision Record: Microservices', space: 'Engineering', excerpt: 'Decision to migrate from the monolithic backend to a Go-based microservices architecture.' },
    { id: '3', title: 'Customer Feedback - May 2025', space: 'Customer Success', excerpt: 'Summary of the top 5 requested features from our enterprise tier customers.' },
  ];

  return sendToOpener({ type: 'confluence_success', pages: mockPages });
}
