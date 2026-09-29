'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Upload,
  ClipboardPaste,
  Mail,
  MessageSquare,
  Mic,
  ArrowRight,
  FileText,
  X,
  Search,
  Check,
  Info,
  Trash2,
  Plus,
  Users,
  Kanban,
  BookOpen,
  Database,
} from 'lucide-react';
import { cn, generateId } from '@/lib/utils';
import { useBRDStore } from '@/lib/brd-store';
import FileUploader from '@/components/workspace/FileUploader';
import type { IngestedContent } from '@/lib/types';
import { useAuthContext } from '@/lib/auth-context';
import { updateUserProfile } from '@/lib/firebase-helpers';
import { useToast } from '@/app/providers';

interface IngestPanelProps {
  onContinue: () => void;
}

type TabKey = 'files' | 'paste' | 'gmail' | 'slack' | 'confluence' | 'jira' | 'transcripts';

interface TabItem {
  key: TabKey;
  label: string;
  icon: React.ElementType;
}

const tabs: TabItem[] = [
  { key: 'files', label: 'Upload Files', icon: Upload },
  { key: 'paste', label: 'Paste Text', icon: ClipboardPaste },
  { key: 'gmail', label: 'Gmail', icon: Mail },
  { key: 'slack', label: 'Slack', icon: MessageSquare },
  { key: 'confluence', label: 'Confluence', icon: BookOpen },
  { key: 'jira', label: 'Jira', icon: Kanban },
  { key: 'transcripts', label: 'Meeting Transcripts', icon: Mic },
];

const sampleEmails = [
  { id: 'e1', from: 'Sarah Chen', subject: 'Project Alpha Kickoff - Requirements', date: '2025-06-10', preview: 'Hi team, here are the initial requirements for Project Alpha. We need to deliver a customer-facing portal with SSO integration, real-time dashboard analytics, and a notification engine...' },
  { id: 'e2', from: 'James Rodriguez', subject: 'RE: Requirement Changes - Sprint 3', date: '2025-06-09', preview: 'After the stakeholder meeting, we need to update the payment gateway integration. The compliance team requires PCI-DSS Level 1 certification for all transaction processing...' },
  { id: 'e3', from: 'Priya Patel', subject: 'Stakeholder Feedback - UX Review', date: '2025-06-08', preview: 'The executive team reviewed the mockups yesterday. Key feedback: simplify the onboarding flow to 3 steps max, add dark mode support, ensure WCAG 2.1 AA compliance...' },
  { id: 'e4', from: 'Michael Thompson', subject: 'Budget Approval - Q3 Development', date: '2025-06-07', preview: 'Finance has approved the Q3 budget. Total allocation: $2.4M for development, $800K for infrastructure, $400K for QA/testing. We need to finalize vendor contracts by June 20...' },
  { id: 'e5', from: 'Lisa Wang', subject: 'Timeline Concerns - Integration Phase', date: '2025-06-06', preview: 'I wanted to flag some concerns about the integration timeline. The third-party API documentation is incomplete, and we may need an additional 2-week buffer for the payment module...' },
  { id: 'e6', from: 'David Kim', subject: 'Technical Review - Architecture Decision', date: '2025-06-05', preview: 'After evaluating our options, I recommend going with a microservices architecture. Key reasons: independent deployability, team autonomy, and better fault isolation...' },
  { id: 'e7', from: 'Emma Wilson', subject: 'Compliance Questions - Data Retention', date: '2025-06-04', preview: 'Legal has raised several questions about data retention policies. We need to define: retention periods for each data category, data deletion workflows, and audit logging...' },
  { id: 'e8', from: 'Alex Turner', subject: 'Feature Request - Reporting Module', date: '2025-06-03', preview: 'Sales team is requesting a custom reporting module. Requirements include: exportable dashboards, scheduled email reports, drill-down capabilities, and multi-tenant data isolation...' },
];

const sampleSlackChannels = [
  {
    id: 'c1',
    name: '#project-alpha',
    messages: [
      { user: 'Sarah C.', text: 'Just pushed the updated requirements doc to Confluence. Please review by EOD.', time: '10:30 AM' },
      { user: 'James R.', text: 'Looks good. One question — are we still targeting AWS for the infrastructure?', time: '10:45 AM' },
      { user: 'Sarah C.', text: 'Yes, confirmed with the CTO. AWS us-east-1 for prod, us-west-2 for DR.', time: '10:52 AM' },
      { user: 'Priya P.', text: 'Can we also add a section for mobile requirements? PM is asking about React Native support.', time: '11:15 AM' },
    ],
  },
  {
    id: 'c2',
    name: '#engineering',
    messages: [
      { user: 'David K.', text: 'DB migration scripts are ready for review. PR #247.', time: '9:00 AM' },
      { user: 'Alex T.', text: 'Reviewed. LGTM, but let\'s add rollback scripts before merging.', time: '9:30 AM' },
      { user: 'David K.', text: 'Good call. Will add rollback support and update the PR.', time: '9:45 AM' },
    ],
  },
  {
    id: 'c3',
    name: '#stakeholders',
    messages: [
      { user: 'Michael T.', text: 'Quarterly review deck is ready. Key metrics look strong.', time: '2:00 PM' },
      { user: 'Lisa W.', text: 'Added the timeline updates to slide 12. Integration risks are highlighted.', time: '2:15 PM' },
      { user: 'Emma W.', text: 'Compliance section updated with latest GDPR requirements.', time: '2:30 PM' },
      { user: 'Michael T.', text: 'Perfect. Meeting with the board is Thursday at 3 PM.', time: '2:45 PM' },
      { user: 'Sarah C.', text: 'I\'ll prepare the technical deep-dive appendix for any follow-up questions.', time: '3:00 PM' },
    ],
  },
];

const sampleTranscriptContent = `[00:00:05] Sarah Chen: Good morning everyone. Let's start the requirements review for Project Alpha.
[00:00:12] James Rodriguez: Thanks Sarah. I've compiled the feedback from last week's stakeholder sessions.
[00:00:25] Sarah Chen: Great. Let's start with the core functional requirements. James, can you walk us through the changes?
[00:00:35] James Rodriguez: Sure. The biggest change is the payment processing module. We need to support multi-currency transactions now — the APAC expansion requires it.
[00:01:02] Priya Patel: That's a significant scope change. Have we assessed the impact on the timeline?
[00:01:15] James Rodriguez: Yes. Lisa ran the analysis. It adds approximately 3 weeks to the integration phase.
[00:01:30] Lisa Wang: Correct. The main driver is the currency conversion API integration and the additional testing requirements for each currency pair.
[00:01:50] Sarah Chen: Understood. What about the non-functional requirements? David, any updates on the performance benchmarks?
[00:02:05] David Kim: We've updated the targets. Response time under 200ms for 95th percentile, 99.9% uptime SLA, and support for 10,000 concurrent users at launch.
[00:02:25] Emma Wilson: From a compliance standpoint, we need to add GDPR Article 17 support — the right to erasure. That needs to be baked into the data architecture.
[00:02:45] Sarah Chen: Critical point. Let's make sure that's captured as a must-have requirement.
[00:03:00] Michael Thompson: Budget-wise, we have room for the multi-currency addition, but we'll need to deprioritize the advanced analytics module to Q4.
[00:03:20] Sarah Chen: Agreed. Let's document that trade-off decision. Any other items before we wrap up?
[00:03:35] Alex Turner: One more — the sales team needs webhook support for their CRM integration. Can we add that to the should-have list?
[00:03:50] Sarah Chen: Noted. Let's add it as a should-have. Great meeting, everyone. I'll update the BRD with today's decisions.`;

const sampleMeetingNotes = `Project Alpha Requirements Review — Meeting Transcript
Date: June 10, 2025
Attendees: Sarah Chen (PM), James Rodriguez (Tech Lead), Priya Patel (UX), Lisa Wang (Engineering), David Kim (Architect), Emma Wilson (Compliance), Michael Thompson (Finance), Alex Turner (Sales Engineering)

Sarah Chen: Welcome everyone. Today we're reviewing the final requirements for Project Alpha before we submit the BRD for approval. Let's start with a quick status update from each workstream.

James Rodriguez: Engineering is on track. We've completed the proof of concept for the microservices architecture. Key decisions: we're going with PostgreSQL for the primary datastore, Redis for caching, and RabbitMQ for async messaging. The API gateway will use Kong.

Priya Patel: UX research is complete. We conducted 15 user interviews and 3 focus groups. Key findings: users want a simplified dashboard with no more than 5 primary actions visible, mobile-first design is essential (67% of our target users access via mobile), and accessibility is a top priority.

Lisa Wang: From the infrastructure side, we've finalized the AWS architecture. Production will run on EKS with auto-scaling configured for 2x peak load. We're implementing blue-green deployments for zero-downtime releases. Estimated monthly infrastructure cost: $45,000.

David Kim: Architecture review identified three areas of concern: 1) Data consistency across microservices — we'll implement the Saga pattern, 2) Authentication flow for SSO needs to support SAML and OIDC, 3) API versioning strategy should follow semantic versioning.

Emma Wilson: Compliance has approved the data handling procedures with two conditions: all PII must be encrypted at rest using AES-256, and we need a complete audit trail for all data access. GDPR, CCPA, and SOC 2 Type II compliance are mandatory.

Michael Thompson: Budget is approved at $3.6M total. Breakdown: Development $2.4M, Infrastructure $480K, QA $320K, Security audit $160K, Contingency $240K. The board wants monthly burn rate reports.

Alex Turner: Sales has pre-sold the platform to 3 enterprise clients. Their requirements are incorporated: custom branding per tenant, SSO integration with their identity providers, and SLA guarantees of 99.95% uptime. These are contractual obligations.

Sarah Chen: Excellent comprehensive overview. Now let's formalize the requirements. The BRD should include the following sections: Executive Summary, Business Objectives, Stakeholder Analysis, Functional Requirements, Non-Functional Requirements, Assumptions and Constraints, Success Metrics, Timeline, Risk Assessment, and Budget Allocation.

The priorities using MoSCoW: Must-have includes core platform, SSO, multi-tenancy, compliance features. Should-have includes analytics dashboard, webhook integrations, mobile app. Could-have includes AI-powered insights, custom reporting builder. Won't-have for V1 includes marketplace integrations, white-labeling.

James Rodriguez: Agreed on priorities. One addition — API rate limiting should be a must-have for enterprise clients. They need guaranteed throughput.

Sarah Chen: Good point. Added. Let's target BRD finalization by June 15th, stakeholder sign-off by June 20th, and development kickoff July 1st.`;

const samplePasteData = [
  { label: 'Email Thread', prefix: '[Email Thread]\n\n' },
  { label: 'Meeting Notes', prefix: '[Meeting Notes]\n\n' },
  { label: 'Slack Export', prefix: '[Slack Export]\n\n' },
  { label: 'Requirements Doc', prefix: '[Requirements Document]' },
];

export default function IngestPanel({ onContinue }: IngestPanelProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('files');
  const { ingestedContent, addIngestedContent, removeIngestedContent, clearIngestedContent } = useBRDStore();
  const { user } = useAuthContext();
  const { toast } = useToast();

  const [gmailConnected, setGmailConnected] = useState(false);
  const [slackConnected, setSlackConnected] = useState(false);
  const [confluenceConnected, setConfluenceConnected] = useState(false);
  const [jiraConnected, setJiraConnected] = useState(false);

  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [isConnectingSlack, setIsConnectingSlack] = useState(false);
  const [isConnectingConfluence, setIsConnectingConfluence] = useState(false);
  const [isConnectingJira, setIsConnectingJira] = useState(false);

  const [liveEmails, setLiveEmails] = useState<any[]>([]);
  const [liveSlackChannels, setLiveSlackChannels] = useState<any[]>([]);
  const [liveConfluencePages, setLiveConfluencePages] = useState<any[]>([]);
  const [liveJiraIssues, setLiveJiraIssues] = useState<any[]>([]);

  useEffect(() => {
    // Check if globally connected or have cached data
    const prefs = user?.preferences?.integrations || {};
    if (prefs.gmail) setGmailConnected(true);
    if (prefs.slack) setSlackConnected(true);
    if (prefs.confluence) setConfluenceConnected(true);
    if (prefs.jira) setJiraConnected(true);

    const checkCache = (key: string, setter: any, connectedSetter: any) => {
      const cached = localStorage.getItem(key);
      if (cached) {
        try {
          setter(JSON.parse(cached));
          connectedSetter(true);
        } catch (e) {}
      }
    };

    checkCache('cached_gmail_emails', setLiveEmails, setGmailConnected);
    checkCache('cached_slack_channels', setLiveSlackChannels, setSlackConnected);
    checkCache('cached_confluence_pages', setLiveConfluencePages, setConfluenceConnected);
    checkCache('cached_jira_issues', setLiveJiraIssues, setJiraConnected);
  }, [user]);

  // Paste tab state
  const [pasteText, setPasteText] = useState('');

  // Gmail tab state
  const [gmailSearch, setGmailSearch] = useState('');
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const [showGmailDialog, setShowGmailDialog] = useState(false);

  // Slack tab state
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
  const [slackRange, setSlackRange] = useState('7d');

  // Confluence tab state
  const [selectedConfluencePages, setSelectedConfluencePages] = useState<Set<string>>(new Set());

  // Jira tab state
  const [selectedJiraIssues, setSelectedJiraIssues] = useState<Set<string>>(new Set());

  // Transcript tab state
  const [transcriptText, setTranscriptText] = useState('');

  const totalChars = ingestedContent.reduce((sum, c) => sum + c.content.length, 0);

  const handleConnectGmail = () => {
    setIsConnectingGmail(true);
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      '/api/auth/gmail',
      'Connect Gmail',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'gmail_success') {
        const emails = event.data.emails || [];
        setLiveEmails(emails);
        setGmailConnected(true);
        localStorage.setItem('cached_gmail_emails', JSON.stringify(emails));
        if (user) {
          updateUserProfile(user.uid, { preferences: { ...(user.preferences || {}), integrations: { ...(user.preferences?.integrations || {}), gmail: true } } } as any).catch(console.error);
        }
        toast({ title: 'Gmail Connected', description: `Successfully loaded ${emails.length || 0} recent emails.` });
        window.removeEventListener('message', handleMessage);
        setIsConnectingGmail(false);
      } else if (event.data?.type === 'gmail_error') {
        toast({ title: 'Connection Failed', description: event.data.error, variant: 'destructive' });
        window.removeEventListener('message', handleMessage);
        setIsConnectingGmail(false);
      }
    };

    window.addEventListener('message', handleMessage);

    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        setIsConnectingGmail(false);
        window.removeEventListener('message', handleMessage);
      }
    }, 500);
  };

  const handleConnectSlack = () => {
    setIsConnectingSlack(true);
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      '/api/auth/slack',
      'Connect Slack',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'slack_success') {
        const channels = event.data.channels || [];
        setLiveSlackChannels(channels);
        setSlackConnected(true);
        localStorage.setItem('cached_slack_channels', JSON.stringify(channels));
        if (user) {
          updateUserProfile(user.uid, { preferences: { ...(user.preferences || {}), integrations: { ...(user.preferences?.integrations || {}), slack: true } } } as any).catch(console.error);
        }
        toast({ title: 'Slack Connected', description: `Successfully loaded ${channels.length || 0} channels.` });
        window.removeEventListener('message', handleMessage);
        setIsConnectingSlack(false);
      } else if (event.data?.type === 'slack_error') {
        toast({ title: 'Connection Failed', description: event.data.error, variant: 'destructive' });
        window.removeEventListener('message', handleMessage);
        setIsConnectingSlack(false);
      }
    };

    window.addEventListener('message', handleMessage);

    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        setIsConnectingSlack(false);
        window.removeEventListener('message', handleMessage);
      }
    }, 500);
  };

  const handleConnectConfluence = () => {
    setIsConnectingConfluence(true);
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      '/api/auth/confluence',
      'Connect Confluence',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'confluence_success') {
        const items = event.data.pages || [];
        setLiveConfluencePages(items);
        setConfluenceConnected(true);
        localStorage.setItem('cached_confluence_pages', JSON.stringify(items));
        if (user) {
          updateUserProfile(user.uid, { preferences: { ...(user.preferences || {}), integrations: { ...(user.preferences?.integrations || {}), confluence: true } } } as any).catch(console.error);
        }
        toast({ title: 'Confluence Connected', description: `Successfully loaded ${items.length || 0} pages.` });
        window.removeEventListener('message', handleMessage);
        setIsConnectingConfluence(false);
      } else if (event.data?.type === 'confluence_error') {
        toast({ title: 'Connection Failed', description: event.data.error, variant: 'destructive' });
        window.removeEventListener('message', handleMessage);
        setIsConnectingConfluence(false);
      }
    };

    window.addEventListener('message', handleMessage);
    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        setIsConnectingConfluence(false);
        window.removeEventListener('message', handleMessage);
      }
    }, 500);
  };

  const handleConnectJira = () => {
    setIsConnectingJira(true);
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      '/api/auth/jira',
      'Connect Jira',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'jira_success') {
        const items = event.data.issues || [];
        setLiveJiraIssues(items);
        setJiraConnected(true);
        localStorage.setItem('cached_jira_issues', JSON.stringify(items));
        if (user) {
          updateUserProfile(user.uid, { preferences: { ...(user.preferences || {}), integrations: { ...(user.preferences?.integrations || {}), jira: true } } } as any).catch(console.error);
        }
        toast({ title: 'Jira Connected', description: `Successfully loaded ${items.length || 0} issues.` });
        window.removeEventListener('message', handleMessage);
        setIsConnectingJira(false);
      } else if (event.data?.type === 'jira_error') {
        toast({ title: 'Connection Failed', description: event.data.error, variant: 'destructive' });
        window.removeEventListener('message', handleMessage);
        setIsConnectingJira(false);
      }
    };

    window.addEventListener('message', handleMessage);
    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        setIsConnectingJira(false);
        window.removeEventListener('message', handleMessage);
      }
    }, 500);
  };

  // Gmail filtering
  const filteredEmails = useMemo(() => {
    if (!gmailSearch) return liveEmails;
    const query = gmailSearch.toLowerCase();
    return liveEmails.filter(
      (e) =>
        e.subject.toLowerCase().includes(query) ||
        e.from.toLowerCase().includes(query)
    );
  }, [liveEmails, gmailSearch]);

  const allEmailsSelected = filteredEmails.length > 0 && filteredEmails.every((e) => selectedEmails.has(e.id));

  const toggleAllEmails = () => {
    if (allEmailsSelected) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(filteredEmails.map((e) => e.id)));
    }
  };

  // Transcript speaker detection
  const detectedSpeakers = useMemo(() => {
    const text = transcriptText;
    const speakers = new Map<string, number>();
    const patterns = [
      /^\[[\d:]+\]\s+(.+?):/gm,
      /^(.+?):\s/gm,
      /^\[(.+?)\]/gm,
    ];
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const name = match[1].trim();
        if (name.length > 1 && name.length < 40) {
          speakers.set(name, (speakers.get(name) || 0) + 1);
        }
      }
    }
    return Array.from(speakers.entries())
      .filter(([, count]) => count >= 1)
      .sort((a, b) => b[1] - a[1]);
  }, [transcriptText]);

  const handleAddPaste = () => {
    if (!pasteText.trim()) return;
    addIngestedContent({
      id: generateId(),
      type: 'paste',
      name: `Pasted text (${pasteText.length} chars)`,
      content: pasteText,
      source: 'Manual paste',
      timestamp: new Date().toISOString(),
    });
    setPasteText('');
  };

  const handleLoadSample = () => {
    setPasteText(sampleMeetingNotes);
  };

  const handleUseSampleData = () => {
    const sampleItems: IngestedContent[] = [
      {
        id: generateId(),
        type: 'paste',
        name: 'Email Thread — Project Requirements',
        content: `From: Sarah Chen <sarah.chen@company.com>\nTo: Project Alpha Team\nSubject: Updated Requirements for Project Alpha\n\nHi team,\n\nFollowing last week's stakeholder meetings, I've compiled the updated requirements for Project Alpha. Please review and provide feedback by EOD Friday.\n\n1. Core Platform Requirements:\n- User authentication with SSO support (SAML 2.0 and OIDC)\n- Multi-tenant architecture supporting at least 50 tenants at launch\n- RESTful API with comprehensive documentation\n- Real-time notifications via WebSocket\n- Role-based access control with customizable permission sets\n\n2. Dashboard & Analytics:\n- Executive dashboard with KPI widgets\n- Real-time data visualization using interactive charts\n- Export capabilities (PDF, CSV, Excel)\n- Scheduled report generation and email delivery\n- Custom date range filtering with drill-down support\n\n3. Integration Requirements:\n- Payment gateway (Stripe, PayPal) for subscription management\n- CRM integration (Salesforce, HubSpot) via webhooks\n- Email service provider integration for transactional emails\n- Cloud storage integration (AWS S3) for document management\n\n4. Security & Compliance:\n- SOC 2 Type II compliance mandatory\n- GDPR and CCPA data handling procedures\n- Encryption at rest (AES-256) and in transit (TLS 1.3)\n- Comprehensive audit logging for all data access\n- Regular penetration testing schedule\n\n5. Performance Targets:\n- Page load time under 2 seconds (95th percentile)\n- API response time under 200ms (95th percentile)\n- 99.95% uptime SLA\n- Support for 10,000 concurrent users at launch\n\nPlease flag any concerns or dependencies by Thursday so we can discuss in our Friday sync.\n\nBest,\nSarah`,
        source: 'Email',
        timestamp: new Date().toISOString(),
      },
      {
        id: generateId(),
        type: 'paste',
        name: 'Meeting Transcript — Feature Discussion',
        content: sampleTranscriptContent,
        source: 'Meeting Transcript',
        timestamp: new Date().toISOString(),
      },
      {
        id: generateId(),
        type: 'paste',
        name: 'Slack Messages — Timeline Discussion',
        content: `#project-alpha — Timeline Discussion\n\nLisa Wang (10:30 AM): Hey team, I've finished the timeline analysis for the integration phase. We're looking at 8 weeks total, broken down as follows:\n- Weeks 1-2: API gateway setup and authentication service\n- Weeks 3-4: Core business logic and database migrations\n- Weeks 5-6: Third-party integrations (payment, CRM)\n- Weeks 7-8: Integration testing and performance optimization\n\nJames Rodriguez (10:45 AM): That's tighter than I expected. Can we parallelize the third-party integrations?\n\nLisa Wang (10:52 AM): Partially. Stripe integration can run parallel to CRM work, but the webhook handler is shared infrastructure. We'd need an additional developer for full parallelization.\n\nSarah Chen (11:05 AM): What's the risk if we don't parallelize?\n\nLisa Wang (11:10 AM): We push the launch date by approximately 2 weeks, from Sept 1 to Sept 15. The main bottleneck is the payment processing certification — PCI-DSS compliance review takes 10 business days minimum.\n\nDavid Kim (11:20 AM): I can help with the webhook infrastructure. I've built similar patterns at my previous company. That would free up capacity for parallelization.\n\nJames Rodriguez (11:25 AM): Great offer, David. Let's discuss the architecture approach in our 2 PM sync.\n\nSarah Chen (11:30 AM): Perfect. I'll update the project plan with the parallelized timeline. @Michael Thompson — can we get approval for one additional contractor to support the integration phase? Budget impact would be ~$25K for 8 weeks.\n\nMichael Thompson (11:45 AM): Let me check with finance. We have some contingency budget available. Will confirm by EOD.\n\nPriya Patel (12:00 PM): Quick UX update — the prototype for the dashboard is ready for review. Key changes from the last iteration:\n1. Simplified navigation to 4 main sections\n2. Added dark mode toggle (per user feedback)\n3. Redesigned the notification center with grouping\n4. Mobile-responsive tables with horizontal scroll\n\nLink to prototype: [Figma link]\n\nSarah Chen (12:15 PM): Looks fantastic, Priya! Let's schedule a walkthrough with the stakeholders this week.\n\nEmma Wilson (12:30 PM): Compliance reminder — all data handling procedures need to be documented before we start the integration phase. I'll need architecture diagrams showing data flow for the privacy impact assessment.\n\nDavid Kim (12:35 PM): I'll have those ready by Wednesday. The microservices data flow diagram is already 80% complete.\n\nSarah Chen (12:40 PM): Great progress everyone! Let's keep this momentum going. Friday standup at 9 AM as usual.`,
        source: 'Slack',
        timestamp: new Date().toISOString(),
      },
    ];
    sampleItems.forEach((item) => addIngestedContent(item));
  };

  const handleImportEmails = () => {
    selectedEmails.forEach((emailId) => {
      const email = liveEmails.find((e) => e.id === emailId) || sampleEmails.find((e) => e.id === emailId);
      if (email) {
        addIngestedContent({
          id: generateId(),
          type: 'gmail',
          name: `${email.subject}`,
          content: `From: ${email.from}\nDate: ${email.date}\nSubject: ${email.subject}\n\n${email.preview || email.snippet || email.content || ''}`,
          source: `Gmail — ${email.from}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    setSelectedEmails(new Set());
  };

  const handleImportSlack = () => {
    selectedChannels.forEach((channelId) => {
      const channel = liveSlackChannels.find((c) => c.id === channelId) || sampleSlackChannels.find((c) => c.id === channelId);
      if (channel) {
        const content = (channel.messages || [])
          .map((m: any) => `${m.user} (${m.time}): ${m.text}`)
          .join('\n');
        addIngestedContent({
          id: generateId(),
          type: 'slack',
          name: channel.name,
          content: `Channel: ${channel.name}\nDate Range: Last ${slackRange}\n\n${content}`,
          source: `Slack — ${channel.name}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    setSelectedChannels(new Set());
  };

  const handleImportConfluence = () => {
    selectedConfluencePages.forEach((pageId) => {
      const page = liveConfluencePages.find((p) => p.id === pageId);
      if (page) {
        addIngestedContent({
          id: generateId(),
          type: 'confluence',
          name: page.title,
          content: `Space: ${page.space}\nTitle: ${page.title}\n\n${page.excerpt}`,
          source: `Confluence — ${page.title}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    setSelectedConfluencePages(new Set());
  };

  const handleImportJira = () => {
    selectedJiraIssues.forEach((issueId) => {
      const issue = liveJiraIssues.find((p) => p.id === issueId);
      if (issue) {
        addIngestedContent({
          id: generateId(),
          type: 'jira',
          name: issue.title,
          content: `Title: ${issue.title}\nStatus: ${issue.status}\n\n${issue.description}`,
          source: `Jira — ${issue.title}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    setSelectedJiraIssues(new Set());
  };

  const handleAddTranscript = () => {
    if (!transcriptText.trim()) return;
    addIngestedContent({
      id: generateId(),
      type: 'transcript',
      name: `Meeting Transcript (${detectedSpeakers.length} speakers)`,
      content: transcriptText,
      source: 'Meeting Transcript',
      timestamp: new Date().toISOString(),
    });
    setTranscriptText('');
  };

  return (
    <div className="space-y-8">
      {/* Sleek Tab Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-3 p-4 rounded-2xl transition-all duration-300 border-2 overflow-hidden group',
                isActive
                  ? 'bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-500 shadow-md shadow-indigo-500/10'
                  : 'bg-white dark:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/80 shadow-sm'
              )}
            >
              {isActive && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
              )}
              <div className={cn(
                "p-2.5 rounded-xl transition-all duration-300",
                isActive ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400" : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 group-hover:scale-110 group-hover:text-gray-700 dark:group-hover:text-gray-300"
              )}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-xs font-semibold tracking-wide transition-colors duration-300",
                isActive ? "text-indigo-700 dark:text-indigo-300" : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300"
              )}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Container */}
      <div className="min-h-[400px] bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl shadow-gray-200/20 dark:shadow-black/20">
        {/* FILES TAB */}
        {activeTab === 'files' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="text-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Upload Documents</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Upload PDFs, Word docs, or text files containing project requirements.</p>
            </div>
            <FileUploader />
            <div className="flex items-center gap-4 py-4">
              <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">or</span>
              <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
            </div>
            <button
              onClick={handleUseSampleData}
              className="w-full group relative flex items-center justify-center gap-2 py-3 text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all overflow-hidden"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-indigo-200/50 dark:via-indigo-500/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              Use Sample Data Instead
            </button>
          </div>
        )}

        {/* PASTE TAB */}
        {activeTab === 'paste' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {samplePasteData.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setPasteText((prev) => item.prefix + prev)}
                  className="px-3 py-1.5 text-xs font-medium rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste your text content here — emails, meeting notes, requirements documents..."
                className="w-full min-h-[200px] px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y"
              />
              <span className="absolute bottom-3 right-3 text-xs text-gray-400 dark:text-gray-500">
                {pasteText.length} chars
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPasteText('')}
                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={handleLoadSample}
                className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
              >
                Load Sample
              </button>
              <button
                onClick={handleAddPaste}
                disabled={!pasteText.trim()}
                className="ml-auto px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all"
              >
                Add to Sources
              </button>
            </div>
          </div>
        )}

        {/* GMAIL TAB */}
        {activeTab === 'gmail' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <Info className="w-4 h-4 text-blue-500 flex-shrink-0" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Connect your Gmail account to import live emails for requirement gathering.
              </p>
            </div>

            {!gmailConnected ? (
              <div className="text-center py-12">
                <Mail className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <button
                  onClick={handleConnectGmail}
                  disabled={isConnectingGmail}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-50"
                >
                  {isConnectingGmail ? 'Connecting...' : 'Connect Gmail'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={gmailSearch}
                      onChange={(e) => setGmailSearch(e.target.value)}
                      placeholder="Search emails..."
                      className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={handleImportEmails}
                    disabled={selectedEmails.size === 0}
                    className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all whitespace-nowrap"
                  >
                    Import Selected ({selectedEmails.size})
                  </button>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        <th className="px-4 py-2.5 text-left w-10">
                          <input
                            type="checkbox"
                            checked={allEmailsSelected}
                            onChange={toggleAllEmails}
                            className="rounded border-gray-300 dark:border-gray-600 text-indigo-600"
                          />
                        </th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">From</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Subject</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden md:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                      {filteredEmails.map((email) => (
                        <tr
                          key={email.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedEmails((prev) => {
                              const next = new Set(prev);
                              if (next.has(email.id)) next.delete(email.id);
                              else next.add(email.id);
                              return next;
                            });
                          }}
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedEmails.has(email.id)}
                              onChange={() => {}}
                              className="rounded border-gray-300 dark:border-gray-600 text-indigo-600"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white whitespace-nowrap">{email.from}</td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-gray-900 dark:text-white">{email.subject}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate max-w-xs">{email.preview}</p>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 hidden md:table-cell whitespace-nowrap">{email.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Removed Gmail OAuth Dialog mock */}
          </div>
        )}

        {/* SLACK TAB */}
        {activeTab === 'slack' && (
          <div className="space-y-4">
            {!slackConnected ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <button
                  onClick={handleConnectSlack}
                  disabled={isConnectingSlack}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-50"
                >
                  {isConnectingSlack ? 'Connecting...' : 'Connect Slack'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Date range pills */}
                <div className="flex gap-2">
                  {['7d', '30d', '90d', 'custom'].map((range) => (
                    <button
                      key={range}
                      onClick={() => setSlackRange(range)}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-full transition-colors',
                        slackRange === range
                          ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      )}
                    >
                      {range === '7d' ? 'Last 7 days' : range === '30d' ? '30 days' : range === '90d' ? '90 days' : 'Custom'}
                    </button>
                  ))}
                </div>

                {/* Channels */}
                <div className="space-y-3">
                  {liveSlackChannels.map((channel) => (
                    <div
                      key={channel.id}
                      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                        <input
                          type="checkbox"
                          checked={selectedChannels.has(channel.id)}
                          onChange={() => {
                            setSelectedChannels((prev) => {
                              const next = new Set(prev);
                              if (next.has(channel.id)) next.delete(channel.id);
                              else next.add(channel.id);
                              return next;
                            });
                          }}
                          className="rounded border-gray-300 dark:border-gray-600 text-indigo-600"
                        />
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {channel.name}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {channel.messages.length} messages
                        </span>
                      </div>
                      <div className="divide-y divide-gray-50 dark:divide-gray-700/30">
                        {channel.messages?.map((msg: any, i: number) => (
                          <div key={i} className="px-4 py-2.5 flex gap-3">
                            <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 flex-shrink-0">
                              {msg.user.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-900 dark:text-white">{msg.user}</span>
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">{msg.time}</span>
                              </div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{msg.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleImportSlack}
                  disabled={selectedChannels.size === 0}
                  className="w-full py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all"
                >
                  Import Selected ({selectedChannels.size} channel{selectedChannels.size !== 1 ? 's' : ''})
                </button>
              </div>
            )}
          </div>
        )}

        {/* CONFLUENCE TAB */}
        {activeTab === 'confluence' && (
          <div className="space-y-4">
            {!confluenceConnected ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <button
                  onClick={handleConnectConfluence}
                  disabled={isConnectingConfluence}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all disabled:opacity-50"
                >
                  {isConnectingConfluence ? 'Connecting...' : 'Connect Confluence'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3">
                  {liveConfluencePages.map((page) => (
                    <div
                      key={page.id}
                      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex items-start p-3 gap-3"
                    >
                      <input
                        type="checkbox"
                        checked={selectedConfluencePages.has(page.id)}
                        onChange={() => {
                          setSelectedConfluencePages((prev) => {
                            const next = new Set(prev);
                            if (next.has(page.id)) next.delete(page.id);
                            else next.add(page.id);
                            return next;
                          });
                        }}
                        className="rounded border-gray-300 dark:border-gray-600 text-indigo-600 mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-semibold text-gray-900 dark:text-white block">{page.title}</span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{page.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleImportConfluence}
                  disabled={selectedConfluencePages.size === 0}
                  className="w-full py-2.5 text-sm font-medium text-white bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 transition-all"
                >
                  Import Selected ({selectedConfluencePages.size} page{selectedConfluencePages.size !== 1 ? 's' : ''})
                </button>
              </div>
            )}
          </div>
        )}

        {/* JIRA TAB */}
        {activeTab === 'jira' && (
          <div className="space-y-4">
            {!jiraConnected ? (
              <div className="text-center py-12">
                <Kanban className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <button
                  onClick={handleConnectJira}
                  disabled={isConnectingJira}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  {isConnectingJira ? 'Connecting...' : 'Connect Jira'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3">
                  {liveJiraIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex items-start p-3 gap-3"
                    >
                      <input
                        type="checkbox"
                        checked={selectedJiraIssues.has(issue.id)}
                        onChange={() => {
                          setSelectedJiraIssues((prev) => {
                            const next = new Set(prev);
                            if (next.has(issue.id)) next.delete(issue.id);
                            else next.add(issue.id);
                            return next;
                          });
                        }}
                        className="rounded border-gray-300 dark:border-gray-600 text-indigo-600 mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-semibold text-gray-900 dark:text-white block">{issue.id}: {issue.title}</span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{issue.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleImportJira}
                  disabled={selectedJiraIssues.size === 0}
                  className="w-full py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all"
                >
                  Import Selected ({selectedJiraIssues.size} issue{selectedJiraIssues.size !== 1 ? 's' : ''})
                </button>
              </div>
            )}
          </div>
        )}

        {/* TRANSCRIPTS TAB */}
        {activeTab === 'transcripts' && (
          <div className="space-y-4">
            <FileUploader />
            <div className="relative">
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                placeholder="Paste raw transcript text here... (Supports Speaker: format, [Speaker] format, [HH:MM:SS] Speaker: format)"
                className="w-full min-h-[200px] px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y font-mono"
              />
            </div>

            {/* Speaker Detection */}
            {detectedSpeakers.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Detected Speakers
                </p>
                <div className="flex flex-wrap gap-2">
                  {detectedSpeakers.map(([name, count]) => (
                    <div
                      key={name}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full"
                    >
                      <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-[10px] font-medium text-indigo-600 dark:text-indigo-400">
                        {name.charAt(0)}
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500">{count} msgs</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setTranscriptText(sampleTranscriptContent)}
                className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
              >
                Load Sample
              </button>
              <button
                onClick={handleAddTranscript}
                disabled={!transcriptText.trim()}
                className="ml-auto px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all"
              >
                Add Transcript
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ingested Content Summary */}
      {ingestedContent.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Ingested Sources ({ingestedContent.length})
            </h4>
            <button
              onClick={clearIngestedContent}
              className="text-xs text-red-500 hover:text-red-600 transition-colors"
            >
              Clear all
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {ingestedContent.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 px-3 py-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
              >
                <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{item.name}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {item.type} · {item.content.length} chars
                  </p>
                </div>
                <button
                  onClick={() => removeIngestedContent(item.id)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <span>{ingestedContent.length} source{ingestedContent.length !== 1 ? 's' : ''}</span>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <span>{totalChars.toLocaleString()} characters</span>
        </div>
        <button
          onClick={onContinue}
          disabled={ingestedContent.length === 0}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Continue to Configure
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
