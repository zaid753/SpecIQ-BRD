'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';

interface ConfigPanelProps {
  config: Record<string, any>;
  onSave: (config: Record<string, any>) => void;
}

export default function ConfigPanel({ config, onSave }: ConfigPanelProps) {
  const [localConfig, setLocalConfig] = useState(config || {
    gmailEnabled: true,
    slackEnabled: true,
    pdfExportEnabled: true,
    maintenanceMode: false,
    geminiTemperature: 0.7,
    maxFileSizeMB: 10,
    announcementBanner: '',
  });

  const handleChange = (field: string, value: any) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(localConfig);
  };

  return (
    <div className="max-w-2xl bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] p-6">
      <h3 className="text-lg font-semibold mb-6">System Configuration</h3>

      <div className="space-y-6">
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Features</h4>
          
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">Gmail Integration</p>
              <p className="text-sm text-gray-500">Allow users to import emails via Gmail OAuth</p>
            </div>
            <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${localConfig.gmailEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${localConfig.gmailEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
            {/* Invisible actual input to handle state via clicks on parent label */}
            <input type="checkbox" className="hidden" checked={localConfig.gmailEnabled} onChange={(e) => handleChange('gmailEnabled', e.target.checked)} />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">Slack Integration</p>
              <p className="text-sm text-gray-500">Allow users to import messages via Slack</p>
            </div>
            <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${localConfig.slackEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${localConfig.slackEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
            <input type="checkbox" className="hidden" checked={localConfig.slackEnabled} onChange={(e) => handleChange('slackEnabled', e.target.checked)} />
          </label>
        </div>

        <hr className="border-gray-200 dark:border-white/10" />

        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">AI Settings</h4>
          
          <div>
            <div className="flex justify-between mb-1">
              <label className="font-medium text-gray-900 dark:text-gray-100">Gemini Temperature</label>
              <span className="text-sm text-gray-500">{localConfig.geminiTemperature}</span>
            </div>
            <p className="text-sm text-gray-500 mb-2">Higher values make output more creative but potentially less structured.</p>
            <input 
              type="range" 
              min="0" max="1" step="0.1" 
              value={localConfig.geminiTemperature}
              onChange={(e) => handleChange('geminiTemperature', parseFloat(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        <hr className="border-gray-200 dark:border-white/10" />

        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">General</h4>
          
          <div>
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-1">Announcement Banner</label>
            <textarea 
              value={localConfig.announcementBanner}
              onChange={(e) => handleChange('announcementBanner', e.target.value)}
              placeholder="Text to display at the top of all pages (leave empty to hide)"
              className="w-full p-3 text-sm border border-white/20 dark:border-white/10 rounded-lg bg-white/40 dark:bg-black/20 focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[80px]"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-1">Max File Size (MB)</label>
            <input 
              type="number" 
              value={localConfig.maxFileSizeMB}
              onChange={(e) => handleChange('maxFileSizeMB', parseInt(e.target.value, 10))}
              className="w-full p-2 text-sm border border-white/20 dark:border-white/10 rounded-lg bg-white/40 dark:bg-black/20 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium shadow-sm"
          >
            <Save className="w-4 h-4" /> Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
