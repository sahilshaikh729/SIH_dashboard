import React, { useState } from 'react';
import { getBackendUrl, setBackendUrl } from '../services/api';
import { Settings, Save, Server, RefreshCw, CheckCircle2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [url, setUrl] = useState(getBackendUrl());
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setBackendUrl(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    window.location.reload();
  };

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">GCS SYSTEM & NETWORK CONFIGURATION</span>
        </div>
      </div>

      <div className="max-w-xl bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4 font-mono text-xs shadow-xl">
        <div className="font-bold text-sky-400 border-b border-slate-800 pb-2 flex items-center gap-2">
          <Server className="w-4 h-4" />
          <span>FASTAPI BACKEND CONNECTION ENDPOINT</span>
        </div>

        {saved && (
          <div className="bg-emerald-950 border border-emerald-600 text-emerald-300 p-2.5 rounded flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Backend endpoint updated successfully! Reloading...</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-slate-400">BACKEND REST BASE URL</label>
          <input 
            type="text" 
            value={url}
            onChange={e => setUrl(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500 font-mono"
            placeholder="http://192.168.1.10:8000/api"
          />
          <div className="text-[10px] text-slate-500">
            Default: http://localhost:8000/api or http://192.168.1.10:8000/api for Raspberry Pi Wi-Fi network.
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded flex items-center gap-2 shadow"
        >
          <Save className="w-4 h-4" />
          <span>SAVE CONFIGURATION</span>
        </button>
      </div>
    </div>
  );
};
