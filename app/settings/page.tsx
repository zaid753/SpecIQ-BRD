'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import AuthGuard from '@/components/auth/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { useAuthContext } from '@/lib/auth-context';
import { useToast } from '@/app/providers';
import {
  Settings,
  FileText,
  Sparkles,
  Bell,
  Palette,
  Shield,
  Download,
  Trash2,
  AlertTriangle,
  Info,
  Sun,
  Moon,
  Monitor,
  Check,
  ChevronDown,
} from 'lucide-react';

/* ─── Toggle Switch ─── */
function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
        enabled ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white/60 backdrop-blur-xl shadow-sm ring-0 transition-transform duration-300 ease-in-out ${
          enabled ? 'translate-x-5' : 'translate-x-0.5'
        } mt-0.5`}
      />
    </button>
  );
}

/* ─── Section Card ─── */
function SectionCard({
  icon: Icon,
  title,
  description,
  children,
  delay = 0,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div
      className="animate-fade-in-up rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 dark:border-white/10 dark:bg-gray-900/60"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30">
          <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/* ─── Default BRD Sections ─── */
const DEFAULT_SECTIONS = [
  'Executive Summary',
  'Scope',
  'Functional Requirements',
  'Non-Functional Requirements',
  'Constraints',
  'Assumptions',
  'Acceptance Criteria',
  'Timeline',
  'Stakeholders',
  'Glossary',
] as const;

type OutputStyle = 'concise' | 'standard' | 'detailed';
type ExportFormat = 'pdf' | 'docx' | 'markdown';
type Theme = 'light' | 'dark' | 'system';

/* ─── Settings Content ─── */
function SettingsContent() {
  const { user } = useAuthContext();
  const { toast } = useToast();

  // BRD Defaults
  const [outputStyle, setOutputStyle] = useState<OutputStyle>('standard');
  const [selectedSections, setSelectedSections] = useState<Set<string>>(
    new Set(DEFAULT_SECTIONS)
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');

  // AI Configuration
  const [temperature, setTemperature] = useState(0.7);
  const [detailLevel, setDetailLevel] = useState<OutputStyle>('standard');

  // Notifications
  const [brdCompletionAlerts, setBrdCompletionAlerts] = useState(true);
  const [weeklyReportEmails, setWeeklyReportEmails] = useState(false);
  const [integrationStatusUpdates, setIntegrationStatusUpdates] = useState(true);

  // Appearance
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Data & Privacy
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');

  const toggleSection = (section: string) => {
    setSelectedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const handleSaveDefaults = () => {
    toast({ title: 'Saved', description: 'BRD defaults updated successfully.', variant: 'success' });
  };

  const handleSaveAI = () => {
    toast({ title: 'Saved', description: 'AI configuration updated.', variant: 'success' });
  };

  const handleSaveNotifications = () => {
    toast({ title: 'Saved', description: 'Notification preferences saved.', variant: 'success' });
  };

  const handleExportData = () => {
    toast({ description: 'Preparing your data export…', variant: 'default' });
    setTimeout(() => {
      toast({ title: 'Export ready', description: 'Your data has been exported.', variant: 'success' });
    }, 2000);
  };

  const handleClearBRDs = () => {
    if (clearConfirmText !== 'CLEAR') return;
    toast({ description: 'All BRDs have been cleared.', variant: 'success' });
    setShowClearConfirm(false);
    setClearConfirmText('');
  };

  const themeOptions: { value: Theme; label: string; icon: React.ElementType }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-6 py-8">
        {/* Page Header */}
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your preferences, AI behavior, notifications, and more.
          </p>
        </div>

        <div className="space-y-6">
          {/* ──────────────── 1. BRD Defaults ──────────────── */}
          <SectionCard
            icon={FileText}
            title="BRD Defaults"
            description="Configure default settings for new BRD documents"
            delay={100}
          >
            <div className="space-y-6">
              {/* Output Style */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Default Output Style
                </label>
                <div className="flex gap-2">
                  {(['concise', 'standard', 'detailed'] as OutputStyle[]).map((style) => (
                    <button
                      key={style}
                      onClick={() => setOutputStyle(style)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all duration-200 ${
                        outputStyle === style
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800/60 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Sections */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Default Sections
                </label>
                <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                  Select which sections to include by default in new BRDs.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DEFAULT_SECTIONS.map((section) => {
                    const isSelected = selectedSections.has(section);
                    return (
                      <button
                        key={section}
                        onClick={() => toggleSection(section)}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-all duration-200 ${
                          isSelected
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400'
                            : 'border-white/20 bg-white/60 backdrop-blur-xl text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-white/10 dark:bg-gray-800/60 dark:text-gray-400 dark:hover:border-gray-600'
                        }`}
                      >
                        <div
                          className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded transition-all duration-200 ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'border border-gray-300 dark:border-gray-600'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </div>
                        <span className="truncate">{section}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Export Format */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Default Export Format
                </label>
                <div className="flex gap-2">
                  {([
                    { value: 'pdf' as ExportFormat, label: 'PDF' },
                    { value: 'docx' as ExportFormat, label: 'DOCX' },
                    { value: 'markdown' as ExportFormat, label: 'Markdown' },
                  ]).map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setExportFormat(fmt.value)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                        exportFormat === fmt.value
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800/60 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSaveDefaults}
                className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Save Defaults
              </button>
            </div>
          </SectionCard>

          {/* ──────────────── 2. AI Configuration ──────────────── */}
          <SectionCard
            icon={Sparkles}
            title="AI Configuration"
            description="Fine-tune AI generation behavior"
            delay={200}
          >
            <div className="space-y-6">
              {/* Temperature Slider */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Temperature
                  </label>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-sm font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                    {temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-indigo-600 dark:bg-gray-700"
                />
                <div className="mt-1 flex justify-between text-xs text-gray-400 dark:text-gray-500">
                  <span>Precise (0.1)</span>
                  <span>Creative (1.0)</span>
                </div>
              </div>

              {/* Output Detail Level */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Output Detail Level
                </label>
                <div className="flex gap-2">
                  {(['concise', 'standard', 'detailed'] as OutputStyle[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setDetailLevel(level)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all duration-200 ${
                        detailLevel === level
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800/60 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info Note */}
              <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800/50 dark:bg-amber-950/20">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                  Temperature controls randomness in generation. Lower values produce more
                  predictable, focused outputs. Higher values increase creativity but may reduce
                  consistency. The detail level affects the depth and length of generated content.
                </p>
              </div>

              <button
                onClick={handleSaveAI}
                className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Save AI Settings
              </button>
            </div>
          </SectionCard>

          {/* ──────────────── 3. Notifications ──────────────── */}
          <SectionCard
            icon={Bell}
            title="Notifications"
            description="Control how you receive updates and alerts"
            delay={300}
          >
            <div className="space-y-4">
              {/* BRD completion alerts */}
              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-white/10 dark:hover:bg-gray-800/50">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    BRD Completion Alerts
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Get notified when BRD generation finishes.
                  </p>
                </div>
                <Toggle enabled={brdCompletionAlerts} onChange={setBrdCompletionAlerts} />
              </div>

              {/* Weekly report emails */}
              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-white/10 dark:hover:bg-gray-800/50">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Weekly Report Emails
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Receive a weekly summary of your BRD activity.
                  </p>
                </div>
                <Toggle enabled={weeklyReportEmails} onChange={setWeeklyReportEmails} />
              </div>

              {/* Integration status updates */}
              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-white/10 dark:hover:bg-gray-800/50">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Integration Status Updates
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Alerts when integrations connect, disconnect, or encounter issues.
                  </p>
                </div>
                <Toggle enabled={integrationStatusUpdates} onChange={setIntegrationStatusUpdates} />
              </div>

              <button
                onClick={handleSaveNotifications}
                className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Save Notifications
              </button>
            </div>
          </SectionCard>

          {/* ──────────────── 4. Appearance ──────────────── */}
          <SectionCard
            icon={Palette}
            title="Appearance"
            description="Customize the look and feel"
            delay={400}
          >
            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Theme
              </label>
              <div className="grid grid-cols-3 gap-3">
                {mounted && themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setTheme(opt.value);
                        toast({ description: `Theme set to ${opt.label}.`, variant: 'success' });
                      }}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 transition-all duration-300 ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-500/10 dark:border-indigo-400 dark:bg-indigo-900/20'
                          : 'border-white/20 bg-white/60 backdrop-blur-xl hover:border-gray-300 hover:shadow-sm dark:border-white/10 dark:bg-gray-800/60 dark:hover:border-gray-600'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`text-sm font-medium transition-colors duration-300 ${
                          isSelected
                            ? 'text-indigo-700 dark:text-indigo-400'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {opt.label}
                      </span>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </SectionCard>

          {/* ──────────────── 5. Data & Privacy ──────────────── */}
          <SectionCard
            icon={Shield}
            title="Data & Privacy"
            description="Manage your data and privacy preferences"
            delay={500}
          >
            <div className="space-y-5">
              {/* Info text */}
              <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800/50 dark:bg-blue-950/20">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-300">
                  Your BRDs and personal data are stored securely and never shared with third
                  parties. Data is encrypted at rest and in transit. You can export or delete your
                  data at any time.
                </p>
              </div>

              {/* Export Data */}
              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 dark:border-white/10">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Export All My Data
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Download all your BRDs, settings, and account data.
                  </p>
                </div>
                <button
                  onClick={handleExportData}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white/60 backdrop-blur-xl px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800/60 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </div>

              {/* Clear All BRDs – Danger */}
              <div className="rounded-xl border-2 border-red-200 bg-red-50/50 p-5 dark:border-red-900/50 dark:bg-red-950/10">
                <div className="mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <h4 className="text-sm font-semibold text-red-700 dark:text-red-400">
                    Danger Zone
                  </h4>
                </div>
                <p className="mb-4 text-xs text-red-600 dark:text-red-400">
                  Clearing all BRDs is permanent. This will remove every BRD document associated
                  with your account. This action cannot be undone.
                </p>

                {!showClearConfirm ? (
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    className="flex items-center gap-2 rounded-lg border border-red-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear All BRDs
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-red-700 dark:text-red-400">
                      Type <span className="font-mono font-bold">CLEAR</span> to confirm:
                    </p>
                    <input
                      type="text"
                      value={clearConfirmText}
                      onChange={(e) => setClearConfirmText(e.target.value)}
                      placeholder="CLEAR"
                      className="w-full rounded-lg border border-red-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-red-800 dark:bg-gray-900/60 dark:text-white"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={handleClearBRDs}
                        disabled={clearConfirmText !== 'CLEAR'}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Permanently Clear
                      </button>
                      <button
                        onClick={() => {
                          setShowClearConfirm(false);
                          setClearConfirmText('');
                        }}
                        className="rounded-lg px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

/* ─── Page ─── */
export default function SettingsPage() {
  return (
    <AuthGuard>
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Navbar
            breadcrumbs={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'Settings', href: '/settings' },
            ]}
          />
          <SettingsContent />
        </div>
      </div>
    </AuthGuard>
  );
}
