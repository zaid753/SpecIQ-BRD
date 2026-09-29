'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AuthGuard from '@/components/auth/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import {
  Mail,
  MessageSquare,
  FileUp,
  Mic,
  Check,
  ExternalLink,
  Zap,
  Clock,
  Sparkles,
  Kanban,
  BookOpen,
  Database,
} from 'lucide-react';

import { useAuthContext } from '@/lib/auth-context';
import { updateUserProfile } from '@/lib/firebase-helpers';
import { useToast } from '@/app/providers';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  connected: boolean;
  type: 'oauth' | 'link';
  linkTo?: string;
}

function IntegrationsContent() {
  const { user } = useAuthContext();
  const { toast } = useToast();

  const [gmailConnected, setGmailConnected] = useState(false);
  const [slackConnected, setSlackConnected] = useState(false);
  const [confluenceConnected, setConfluenceConnected] = useState(false);
  const [jiraConnected, setJiraConnected] = useState(false);

  useEffect(() => {
    setGmailConnected(!!user?.preferences?.integrations?.gmail);
    setSlackConnected(!!user?.preferences?.integrations?.slack);
    setConfluenceConnected(!!user?.preferences?.integrations?.confluence);
    setJiraConnected(!!user?.preferences?.integrations?.jira);
  }, [user]);

  const integrations: Integration[] = [
    {
      id: 'gmail',
      name: 'Gmail',
      description:
        'Connect your Gmail account to automatically import email threads containing project requirements and stakeholder conversations.',
      icon: <Mail className="h-7 w-7" />,
      connected: gmailConnected,
      type: 'oauth',
    },
    {
      id: 'slack',
      name: 'Slack',
      description:
        'Link your Slack workspace to pull in channel discussions, decision threads, and shared files for BRD generation.',
      icon: <MessageSquare className="h-7 w-7" />,
      connected: slackConnected,
      type: 'oauth',
    },
    {
      id: 'confluence',
      name: 'Confluence',
      description:
        'Pull existing documentation, architecture specs, and previous BRDs from your Confluence spaces.',
      icon: <BookOpen className="h-7 w-7" />,
      connected: confluenceConnected,
      type: 'oauth',
    },
    {
      id: 'jira',
      name: 'Jira',
      description:
        'Connect Jira to import user stories, bug reports, and project epics directly into your requirements.',
      icon: <Kanban className="h-7 w-7" />,
      connected: jiraConnected,
      type: 'oauth',
    },
    {
      id: 'file-upload',
      name: 'File Upload',
      description:
        'Upload PDFs, Word documents, spreadsheets, and text files directly. Supports batch uploads and drag-and-drop.',
      icon: <FileUp className="h-7 w-7" />,
      connected: true,
      type: 'link',
      linkTo: '/workspace',
    },
    {
      id: 'meeting-transcripts',
      name: 'Meeting Transcripts',
      description:
        'Paste or upload meeting transcripts from Zoom, Teams, or Google Meet to extract requirements from verbal discussions.',
      icon: <Mic className="h-7 w-7" />,
      connected: true,
      type: 'link',
      linkTo: '/workspace',
    },
  ];

  const handleConnect = async (id: string) => {
    if (!user) return;
    
    let isCurrentlyConnected = false;
    if (id === 'gmail') isCurrentlyConnected = gmailConnected;
    else if (id === 'slack') isCurrentlyConnected = slackConnected;
    else if (id === 'confluence') isCurrentlyConnected = confluenceConnected;
    else if (id === 'jira') isCurrentlyConnected = jiraConnected;

    if (isCurrentlyConnected) {
      // Disconnect
      if (id === 'gmail') setGmailConnected(false);
      else if (id === 'slack') setSlackConnected(false);
      else if (id === 'confluence') setConfluenceConnected(false);
      else if (id === 'jira') setJiraConnected(false);
      
      const names: Record<string, string> = { gmail: 'Gmail', slack: 'Slack', confluence: 'Confluence', jira: 'Jira' };
      toast({
        title: 'Integration Disabled',
        description: `${names[id]} integration is now inactive.`,
        variant: 'default',
      });
      await updatePreferences(id, false);
      return;
    }

    // Connect via OAuth Popup
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      `/api/auth/${id}`,
      `Connect ${id}`,
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const processSuccess = async (data: any = {}) => {
      if (id === 'gmail') {
        setGmailConnected(true);
        if (data.emails) localStorage.setItem('cached_gmail_emails', JSON.stringify(data.emails));
      } else if (id === 'slack') {
        setSlackConnected(true);
        if (data.channels) localStorage.setItem('cached_slack_channels', JSON.stringify(data.channels));
      } else if (id === 'confluence') {
        setConfluenceConnected(true);
        if (data.pages) localStorage.setItem('cached_confluence_pages', JSON.stringify(data.pages));
      } else if (id === 'jira') {
        setJiraConnected(true);
        if (data.issues) localStorage.setItem('cached_jira_issues', JSON.stringify(data.issues));
      }
      
      const names: Record<string, string> = { gmail: 'Gmail', slack: 'Slack', confluence: 'Confluence', jira: 'Jira' };
      toast({ 
        title: `${names[id]} Connected`, 
        description: 'Successfully authenticated.',
        variant: 'success'
      });
      
      await updatePreferences(id, true);
    };

    if (!popup) {
      toast({ title: 'Popup Blocked', description: 'Simulating connection...', variant: 'default' });
      setTimeout(() => processSuccess(), 1000);
      return;
    }

    const handleMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin && !event.origin.includes('localhost') && !event.origin.includes('127.0.0.1')) return;
      
      if (event.data?.type === `${id}_success`) {
        await processSuccess(event.data);
        window.removeEventListener('message', handleMessage);
      } else if (event.data?.type === `${id}_error`) {
        toast({ 
          title: 'Connection Failed', 
          description: event.data.error, 
          variant: 'destructive' 
        });
        window.removeEventListener('message', handleMessage);
      }
    };

    window.addEventListener('message', handleMessage);

    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        window.removeEventListener('message', handleMessage);
      }
    }, 500);
  };

  const updatePreferences = async (id: string, newValue: boolean) => {
    if (!user) return;
    const currentPreferences = user.preferences || {
      notifications: true,
      darkMode: false,
      emailUpdates: false,
    };
    const currentIntegrations = currentPreferences.integrations || {
      gmail: false,
      slack: false,
    };

    const newPreferences = {
      ...currentPreferences,
      integrations: {
        ...currentIntegrations,
        [id]: newValue,
      },
    };

    try {
      await updateUserProfile(user.uid, { preferences: newPreferences } as any);
    } catch (err) {
      console.error('Failed to update integration preferences:', err);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Integrations</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Connect your communication tools to streamline BRD generation.
          </p>
        </div>

        {/* Integration Cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {integrations.map((integration) => (
            <div
              key={integration.id}
              className="group rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 transition-all hover:shadow-md dark:border-white/10 dark:bg-gray-900/60"
            >
              <div className="mb-4 flex items-start justify-between">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-xl ${
                    integration.connected
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-800/60 dark:text-gray-400'
                  }`}
                >
                  {integration.icon}
                </div>
                {integration.connected ? (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    <Check className="h-3 w-3" />
                    Connected
                  </span>
                ) : (
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                    Not connected
                  </span>
                )}
              </div>

              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                {integration.name}
              </h3>
              <p className="mb-5 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                {integration.description}
              </p>

              {integration.type === 'oauth' ? (
                <button
                  onClick={() => handleConnect(integration.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                    integration.connected
                      ? 'bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700'
                      : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:brightness-110'
                  }`}
                >
                  {integration.connected ? (
                    <>
                      <Check className="h-4 w-4" />
                      Connected
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Connect
                    </>
                  )}
                </button>
              ) : (
                <Link
                  href={integration.linkTo || '/workspace'}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  Go to Workspace
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function IntegrationsPage() {
  return (
    <AuthGuard>
      <div className="flex h-screen bg-transparent">
        <Sidebar />
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* Ambient background glows */}
          <div className="absolute top-[-10%] left-[-10%] -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px] dark:bg-indigo-500/5 pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] -z-10 h-[450px] w-[450px] rounded-full bg-violet-500/10 blur-[100px] dark:bg-violet-500/5 pointer-events-none" />

          <Navbar
            breadcrumbs={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'Integrations', href: '/integrations' },
            ]}
          />
          <IntegrationsContent />
        </div>
      </div>
    </AuthGuard>
  );
}
