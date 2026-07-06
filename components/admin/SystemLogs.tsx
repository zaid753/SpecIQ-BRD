'use client';

import { useState } from 'react';
import { SystemLog } from '@/lib/types';
import { AlertCircle, AlertTriangle, Info, Search } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function SystemLogs({ logs }: { logs: SystemLog[] }) {
  const [filter, setFilter] = useState('all');

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const filteredLogs = logs.filter(log => filter === 'all' || log.type === filter);

  return (
    <div className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] overflow-hidden flex flex-col h-[600px]">
      <div className="p-4 border-b bg-white/40 dark:bg-black/20 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search logs..." 
            className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="all">All Logs</option>
          <option value="info">Info</option>
          <option value="warning">Warnings</option>
          <option value="error">Errors</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            No logs found matching criteria.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-white/40/50 dark:bg-black/20/30 text-gray-500 sticky top-0 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-2 font-medium">Type</th>
                <th className="px-6 py-2 font-medium">Message</th>
                <th className="px-6 py-2 font-medium">Time</th>
                <th className="px-6 py-2 font-medium">User ID</th>
              </tr>
            </thead>
            <tbody className="divide-y border-t">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-white/40 dark:hover:bg-gray-800/50 group cursor-pointer">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      {getLogIcon(log.type)}
                      <span className="capitalize">{log.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 font-medium truncate max-w-xs" title={log.message}>{log.message}</td>
                  <td className="px-6 py-3 text-gray-500 whitespace-nowrap">{formatRelativeTime(log.timestamp)}</td>
                  <td className="px-6 py-3 text-gray-500 font-mono text-xs">{log.userId || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
