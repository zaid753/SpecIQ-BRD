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
    return sendToOpener({ type: 'jira_error', error });
  }

  // Simulated Jira Data
  const mockIssues = [
    { id: 'PROJ-101', title: 'Implement User Authentication', status: 'In Progress', description: 'Add OAuth login for Google and GitHub.' },
    { id: 'PROJ-102', title: 'Design Database Schema for BRD', status: 'To Do', description: 'Create tables for projects, users, and BRD documents.' },
    { id: 'PROJ-103', title: 'Fix Navigation Bug on Mobile', status: 'Done', description: 'Menu button is unresponsive on iOS Safari.' },
  ];

  return sendToOpener({ type: 'jira_success', issues: mockIssues });
}
