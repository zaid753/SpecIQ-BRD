'use client';

import React, { useState, useEffect } from 'react';
import AuthGuard from '@/components/auth/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { useAuthContext } from '@/lib/auth-context';
import { useBRDs } from '@/hooks/useBRDs';
import { useToast } from '@/app/providers';
import {
  User,
  Camera,
  Save,
  Loader2,
  Lock,
  Bell,
  Trash2,
  Mail,
  Calendar,
  FileText,
  Check,
  AlertTriangle,
  Eye,
  EyeOff,
  MessageSquare,
  Zap,
} from 'lucide-react';

function ProfileContent() {
  const { user } = useAuthContext();
  const { brds } = useBRDs(user?.uid);
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [editingName, setEditingName] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Password change
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Notifications
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [brdAlerts, setBrdAlerts] = useState(true);

  // Delete account
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user?.displayName]);

  const handleSaveName = async () => {
    if (!user || !displayName.trim()) return;
    setSavingName(true);
    try {
      const { auth } = await import('@/lib/firebase');
      const { updateProfile } = await import('firebase/auth');
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      }

      // Update Realtime DB user profile
      const { updateUserProfile } = await import('@/lib/firebase-helpers');
      await updateUserProfile(user.uid, { displayName: displayName.trim() });

      setEditingName(false);
      toast({ description: 'Name updated successfully', variant: 'success' });
    } catch (err) {
      console.error('Failed to update name:', err);
      toast({ description: 'Failed to update name', variant: 'destructive' });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user || !currentPassword || !newPassword) return;
    if (newPassword !== confirmPassword) {
      toast({ description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }

    setChangingPassword(true);
    try {
      const { auth } = await import('@/lib/firebase');
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import(
        'firebase/auth'
      );
      if (!auth.currentUser) throw new Error('Not authenticated');
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordSection(false);
      toast({ description: 'Password changed successfully', variant: 'success' });
    } catch (err: unknown) {
      console.error('Password change error:', err);
      const message = err instanceof Error && 'code' in err && (err as { code: string }).code === 'auth/wrong-password'
        ? 'Current password is incorrect'
        : 'Failed to change password';
      toast({ description: message as string, variant: 'destructive' });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || deleteConfirmText !== 'DELETE') return;
    setDeleting(true);
    try {
      const { auth, database } = await import('@/lib/firebase');
      const { ref, remove } = await import('firebase/database');
      
      // Delete user BRDs
      await remove(ref(database, `brds/${user.uid}`));
      // Delete user doc
      await remove(ref(database, `users/${user.uid}`));

      // Delete Firebase Auth account
      if (auth.currentUser) {
        await auth.currentUser.delete();
      }
      toast({ description: 'Account deleted', variant: 'default' });
    } catch (err) {
      console.error('Delete account error:', err);
      toast({ description: 'Failed to delete account. You may need to re-authenticate.', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : 'Unknown';

  const lastActive = user?.lastActive
    ? new Date(user.lastActive).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Unknown';

  const initials = (user?.displayName || user?.email || 'U')
    .split(/[\s@]/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-6 py-8">
        {/* Header */}
        <h1 className="mb-8 text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>

        {/* User Info Card */}
        <div className="rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 dark:border-white/10 dark:bg-gray-900/60">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="relative">
              {user?.photoURL && !imgError ? (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-indigo-100 dark:ring-indigo-900/50"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white ring-4 ring-indigo-100 dark:ring-indigo-900/50">
                  {initials}
                </div>
              )}
            </div>

            {/* Name & Email */}
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-3">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="rounded-lg border border-gray-300 bg-white/60 backdrop-blur-xl px-3 py-1.5 text-lg font-semibold text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800/60 dark:text-white"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      disabled={savingName}
                      className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingName(false);
                        setDisplayName(user?.displayName || '');
                      }}
                      className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {user?.displayName || 'Set your name'}
                    </h2>
                    <button
                      onClick={() => setEditingName(true)}
                      className="rounded-lg px-2 py-1 text-sm text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
              <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Mail className="h-4 w-4" />
                {user?.email || 'No email'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-4 text-center dark:border-white/10 dark:bg-gray-900/60">
            <FileText className="mx-auto mb-2 h-5 w-5 text-indigo-500" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{brds.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">BRDs Created</p>
          </div>
          <div className="rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-4 text-center dark:border-white/10 dark:bg-gray-900/60">
            <Calendar className="mx-auto mb-2 h-5 w-5 text-violet-500" />
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{memberSince}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Member Since</p>
          </div>
          <div className="rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-4 text-center dark:border-white/10 dark:bg-gray-900/60">
            <Zap className="mx-auto mb-2 h-5 w-5 text-emerald-500" />
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{lastActive}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last Active</p>
          </div>
        </div>

        {/* Connected Integrations */}
        <div className="mt-6 rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 dark:border-white/10 dark:bg-gray-900/60">
          <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Connected Integrations
          </h3>
          <div className="space-y-3">
            {[
              { name: 'Gmail', icon: <Mail className="h-5 w-5" />, connected: false },
              { name: 'Slack', icon: <MessageSquare className="h-5 w-5" />, connected: false },
              { name: 'File Upload', icon: <FileText className="h-5 w-5" />, connected: true },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className="text-gray-500 dark:text-gray-400">{item.icon}</div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {item.name}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    item.connected
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-800/60 dark:text-gray-400'
                  }`}
                >
                  {item.connected ? 'Connected' : 'Not connected'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Password Change */}
        <div className="mt-6 rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 dark:border-white/10 dark:bg-gray-900/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Change Password
              </h3>
            </div>
            <button
              onClick={() => setShowPasswordSection(!showPasswordSection)}
              className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {showPasswordSection ? 'Cancel' : 'Change'}
            </button>
          </div>

          {showPasswordSection && (
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 pr-10 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800/60 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800/60 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800/60 dark:text-white"
                />
              </div>
              <button
                onClick={handleChangePassword}
                disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {changingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Update Password
              </button>
            </div>
          )}
        </div>

        {/* Notification Preferences */}
        <div className="mt-6 rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl p-6 dark:border-white/10 dark:bg-gray-900/60">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Notification Preferences
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email Notifications
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Receive updates about your BRDs via email.
                </p>
              </div>
              <button
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  emailNotifications ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white/60 backdrop-blur-xl shadow-sm transition-transform ${
                    emailNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  BRD Completion Alerts
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Get notified when BRD generation finishes.
                </p>
              </div>
              <button
                onClick={() => setBrdAlerts(!brdAlerts)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  brdAlerts ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white/60 backdrop-blur-xl shadow-sm transition-transform ${
                    brdAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="mt-6 rounded-xl border-2 border-red-200 bg-red-50/50 p-6 dark:border-red-900/50 dark:bg-red-950/10">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <h3 className="text-base font-semibold text-red-700 dark:text-red-400">
              Danger Zone
            </h3>
          </div>
          <p className="mb-4 text-sm text-red-600 dark:text-red-400">
            Once you delete your account, all of your data including BRDs, settings, and history
            will be permanently removed. This action cannot be undone.
          </p>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 rounded-lg border border-red-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-red-700 dark:text-red-400">
                Type <span className="font-mono font-bold">DELETE</span> to confirm:
              </p>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full rounded-lg border border-red-300 bg-white/60 backdrop-blur-xl px-4 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-red-800 dark:bg-gray-900/60 dark:text-white"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmText !== 'DELETE' || deleting}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Permanently Delete
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText('');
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
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Navbar
            breadcrumbs={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: 'Profile', href: '/profile' },
            ]}
          />
          <ProfileContent />
        </div>
      </div>
    </AuthGuard>
  );
}
