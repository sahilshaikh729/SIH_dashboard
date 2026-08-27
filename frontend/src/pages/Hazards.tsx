import React from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Flame, AlertTriangle, ShieldAlert, MapPin } from 'lucide-react';

export const HazardsPage: React.FC = () => {
  const store = useGCSStore();
  const hazards = store.hazards;

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-500" />
          <span className="font-bold text-sm text-slate-100">DISASTER HAZARD & ENVIRONMENTAL RISK REGISTER</span>
        </div>
        <span className="bg-amber-950 text-amber-300 border border-amber-600 px-2 py-0.5 rounded font-mono text-[10px]">
          ACTIVE HAZARDS: {hazards.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hazards.map((h) => (
          <div key={h.hazard_id} className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2 font-mono text-xs shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-amber-400 text-sm">{h.hazard_id}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                h.severity === 'CRITICAL' ? 'bg-red-950 text-red-200 border border-red-700' : 'bg-amber-950 text-amber-200 border border-amber-700'
              }`}>
                {h.severity} SEVERITY
              </span>
            </div>

            <div className="text-slate-200 font-bold text-sm">{h.category}</div>
            <div className="text-slate-400 text-[11px]">
              YOLO Confidence: <strong className="text-emerald-400">{Math.round(h.confidence * 100)}%</strong>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-2 rounded text-[11px] text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-sky-400 inline mr-1" />
              <span>Location: {h.latitude.toFixed(5)}, {h.longitude.toFixed(5)}</span>
            </div>

            <div className="text-amber-300/90 bg-amber-950/40 border border-amber-800/60 p-2 rounded text-[11px] italic">
              Action: {h.action_recommendation}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
