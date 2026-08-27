import React, { useState } from 'react';
import { api } from '../../services/api';
import { useGCSStore } from '../../store/gcsStore';
import { Play, Pause, AlertTriangle, UserPlus, Flame, BatteryLow, WifiOff, RefreshCw } from 'lucide-react';

export const SimulatorPanel: React.FC = () => {
  const store = useGCSStore();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleControl = async (action: string, extra?: any) => {
    setLoading(true);
    try {
      const res = await api.controlSimulator(action, extra);
      setMsg(`Action executed: ${action.toUpperCase()}`);
      setTimeout(() => setMsg(null), 3000);
    } catch (err: any) {
      setMsg(`Failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2 select-none font-mono text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
        <div className="flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
          <span className="font-bold text-slate-200">SIMULATOR CONTROLS</span>
        </div>
        <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-600 px-1.5 py-0.5 rounded font-bold">
          DEV & TEST
        </span>
      </div>

      {msg && (
        <div className="text-[10px] bg-sky-950 text-sky-300 px-2 py-1 rounded border border-sky-800 animate-pulse">
          {msg}
        </div>
      )}

      {/* Main playback control row */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={() => handleControl('start')}
          className="flex items-center justify-center gap-1 bg-emerald-700 hover:bg-emerald-600 text-white py-1.5 rounded font-bold transition-all"
        >
          <Play className="w-3.5 h-3.5" />
          <span>START</span>
        </button>
        <button
          onClick={() => handleControl('pause')}
          className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-1.5 rounded font-bold transition-all"
        >
          <Pause className="w-3.5 h-3.5" />
          <span>PAUSE</span>
        </button>
        <button
          onClick={() => handleControl('resume')}
          className="flex items-center justify-center gap-1 bg-sky-700 hover:bg-sky-600 text-white py-1.5 rounded font-bold transition-all"
        >
          <span>RESUME</span>
        </button>
      </div>

      {/* Fault Injection & Synthetic Target Actions */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button
          onClick={() => handleControl('inject_survivor')}
          className="flex items-center justify-center gap-1.5 bg-red-950 hover:bg-red-900 border border-red-700 text-red-200 py-1.5 rounded transition-all font-semibold"
        >
          <UserPlus className="w-3.5 h-3.5 text-red-400" />
          <span>INJECT SURVIVOR</span>
        </button>

        <button
          onClick={() => handleControl('inject_hazard', { hazard_type: 'Fire' })}
          className="flex items-center justify-center gap-1.5 bg-amber-950 hover:bg-amber-900 border border-amber-700 text-amber-200 py-1.5 rounded transition-all font-semibold"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>INJECT HAZARD</span>
        </button>

        <button
          onClick={() => handleControl('low_battery')}
          className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 py-1.5 rounded border border-slate-700 transition-all"
        >
          <BatteryLow className="w-3.5 h-3.5" />
          <span>LOW BATTERY</span>
        </button>

        <button
          onClick={() => handleControl('gps_loss')}
          className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-400 py-1.5 rounded border border-slate-700 transition-all"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>GPS LOSS</span>
        </button>

        <button
          onClick={() => handleControl('comm_loss')}
          className="flex items-center justify-center gap-1.5 bg-red-900/60 hover:bg-red-800 text-red-200 py-1.5 rounded border border-red-600 transition-all font-bold"
        >
          <WifiOff className="w-3.5 h-3.5 text-red-400" />
          <span>COMM LOSS</span>
        </button>

        <button
          onClick={() => handleControl('restore_comm')}
          className="flex items-center justify-center gap-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 py-1.5 rounded border border-emerald-700 transition-all font-bold"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>RESTORE COMM</span>
        </button>
      </div>
    </div>
  );
};
