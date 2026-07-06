'use client';

import { useState, useEffect } from 'react';
import { useAuthContext } from '@/lib/auth-context';
import AuthGuard from '@/components/auth/AuthGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import UsersTable from '@/components/admin/UsersTable';
import AnalyticsCharts from '@/components/admin/AnalyticsCharts';
import SystemLogs from '@/components/admin/SystemLogs';
import ConfigPanel from '@/components/admin/ConfigPanel';
import Navbar from '@/components/layout/Navbar';
import { Users, FileText, Activity, Clock, Database, Zap, Shield, Lock, ArrowRight } from 'lucide-react';
import { updateUserProfile, updateAdminConfig, logAdminEvent, subscribeToPath } from '@/lib/firebase-helpers';
import { User, AdminStats, SystemLog } from '@/lib/types';
import { useToast } from '@/app/providers';

// Sample logs for demo since we don't have real logs populated
const sampleLogs: SystemLog[] = [
  { id: '1', type: 'info', message: 'System startup successful', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), userId: 'system' },
  { id: '2', type: 'warning', message: 'High API latency detected', timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), userId: 'system' },
  { id: '3', type: 'error', message: 'Failed to process PDF file', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), userId: 'user123' },
  { id: '4', type: 'info', message: 'New user registered', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), userId: 'user456' },
  { id: '5', type: 'info', message: 'BRD Generation completed', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), userId: 'user789' },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [config, setConfig] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthContext();
  const { toast } = useToast();
  const [adminPassword, setAdminPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    setIsLoading(true);

    const unsubUsers = subscribeToPath<Record<string, User>>('users', (data) => {
      if (data) {
        setUsers(Object.values(data));
      } else {
        setUsers([]);
      }
      setIsLoading(false);
    });

    const unsubStats = subscribeToPath<AdminStats>('admin/stats', (data) => {
      if (data) {
        setStats(data);
      } else {
        // Fallback mock stats if none exist
        setStats({
          totalUsers: users.length || 0,
          totalBRDs: 0,
          activeToday: 5,
          totalTokensUsed: 1250000,
          avgGenerationTime: 45,
          topSources: []
        });
      }
    });

    const unsubConfig = subscribeToPath<Record<string, any>>('admin/config', (data) => {
      setConfig(data || {});
    });

    return () => {
      unsubUsers();
      unsubStats();
      unsubConfig();
    };
  }, [isAuthenticated]);

  const handleRoleToggle = async (uid: string, newRole: string) => {
    try {
      await updateUserProfile(uid, { role: newRole as 'user'|'admin' });
      setUsers(users.map(u => u.uid === uid ? { ...u, role: newRole as 'user'|'admin' } : u));
      toast({ title: "Role updated", description: "User role has been successfully updated." });
    } catch (error) {
      toast({ title: "Update failed", description: "Could not update user role.", variant: "destructive" });
    }
  };

  const handleDeleteUser = async (uid: string) => {
    // In a real app, this would require a cloud function to fully delete auth + data
    toast({ title: "Not implemented", description: "User deletion requires backend implementation.", variant: "destructive" });
  };

  const handleSaveConfig = async (newConfig: Record<string, any>) => {
    try {
      await updateAdminConfig(newConfig);
      setConfig(newConfig);
      toast({ title: "Configuration saved", description: "System settings have been updated." });
      
      // Log the admin action
      if (user) {
        await logAdminEvent({
          type: 'info',
          message: 'System configuration updated',
          userId: user.uid
        });
      }
    } catch (error) {
      toast({ title: "Save failed", description: "Could not save system configuration.", variant: "destructive" });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent">
        {/* Animated Background Elements */}
        <div className="absolute -top-40 left-1/4 h-96 w-96 animate-pulse rounded-full bg-indigo-400/20 blur-[100px] dark:bg-indigo-900/20" />
        <div className="absolute -bottom-40 right-1/4 h-96 w-96 animate-pulse rounded-full bg-violet-400/20 blur-[100px] dark:bg-violet-900/20" style={{ animationDelay: '2s' }} />

        <div className="relative z-10 w-full max-w-md px-6">
          <div className="overflow-hidden rounded-3xl border border-white/40 bg-white/60 backdrop-blur-xl p-10 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-black/40">
            <div className="mb-8 flex flex-col items-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Admin Security</h2>
              <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
                Enter your master password to access the system administration panel.
              </p>
            </div>

            <div className="space-y-6">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input 
                  type="password" 
                  value={adminPassword} 
                  onChange={(e) => setAdminPassword(e.target.value)} 
                  className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-xl/50 py-3.5 pl-12 pr-4 text-sm font-medium text-gray-900 outline-none transition-all focus:border-indigo-500 focus:bg-white/60 backdrop-blur-xl focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-gray-950/50 dark:text-white dark:focus:border-indigo-500 dark:focus:bg-gray-900"
                  placeholder="Master password..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (adminPassword === '123456') setIsAuthenticated(true);
                      else toast({ title: "Access Denied", description: "Incorrect credentials.", variant: "destructive" });
                    }
                  }}
                />
              </div>

              <button 
                onClick={() => { 
                  if (adminPassword === '123456') setIsAuthenticated(true); 
                  else toast({ title: "Access Denied", description: "Incorrect credentials.", variant: "destructive" });
                }}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gray-900 px-6 py-3.5 font-medium text-white transition-all hover:bg-gray-800 hover:shadow-lg dark:bg-white/60 backdrop-blur-xl dark:text-gray-900 dark:hover:bg-gray-100"
              >
                <span>Authorize</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar showBreadcrumb breadcrumbs={[{ label: 'Admin', href: '/admin' }]} />
        
        <div className="flex flex-1 overflow-hidden">
          <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
          
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
              <h1 className="text-2xl font-bold mb-8 capitalize">{activeTab.replace('-', ' ')}</h1>
              
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {activeTab === 'overview' && stats && (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center">
                            <Users className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Total Users</p>
                            <h3 className="text-2xl font-bold">{stats.totalUsers}</h3>
                          </div>
                        </div>
                        
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 flex items-center justify-center">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Total BRDs</p>
                            <h3 className="text-2xl font-bold">{stats.totalBRDs}</h3>
                          </div>
                        </div>
                        
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center justify-center">
                            <Activity className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Active Today</p>
                            <h3 className="text-2xl font-bold">{stats.activeToday}</h3>
                          </div>
                        </div>
                        
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 flex items-center justify-center">
                            <Clock className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Avg Gen Time</p>
                            <h3 className="text-2xl font-bold">{stats.avgGenerationTime}s</h3>
                          </div>
                        </div>
                        
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 flex items-center justify-center">
                            <Zap className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Tokens Used</p>
                            <h3 className="text-2xl font-bold">{(stats.totalTokensUsed / 1000000).toFixed(1)}M</h3>
                          </div>
                        </div>
                        
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-lg">
                          <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400 flex items-center justify-center">
                            <Database className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Storage Used</p>
                            <h3 className="text-2xl font-bold">14.2 GB</h3>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-8">
                        <UsersTable 
                          title="Recent Signups"
                          users={users.slice(0, 5)} 
                          onRoleToggle={handleRoleToggle} 
                          onDelete={handleDeleteUser} 
                        />
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'users' && (
                    <UsersTable 
                      users={users} 
                      onRoleToggle={handleRoleToggle} 
                      onDelete={handleDeleteUser} 
                    />
                  )}
                  
                  {activeTab === 'analytics' && (
                    <AnalyticsCharts />
                  )}
                  
                  {activeTab === 'logs' && (
                    <SystemLogs logs={sampleLogs} />
                  )}
                  
                  {activeTab === 'usage' && (
                    <div className="bg-white/60 backdrop-blur-xl dark:bg-gray-900/60 border rounded-xl shadow-sm p-6 text-center text-gray-500">
                      AI Usage dashboard coming soon.
                    </div>
                  )}
                  
                  {activeTab === 'config' && (
                    <ConfigPanel config={config} onSave={handleSaveConfig} />
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
