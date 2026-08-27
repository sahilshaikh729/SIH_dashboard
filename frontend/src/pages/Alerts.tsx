import React, { useState } from 'react';
import { useGCSStore, actions } from '../store/gcsStore';
import { ShieldAlert, CheckCircle2, AlertOctagon, Filter, Check } from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const store = useGCSStore();
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  const alerts = store.alerts.filter(a => filterSeverity === 'ALL' || a.severity === filterSeverity);

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          <span className="font-bold text-sm text-slate-100">EMERGENCY ALERT CENTER</span>
        </div>

        {/* Severity Filter Pills */}
        <div className="flex items-center bg-slate-950 p-1 rounded border border-slate-800 font-mono text-[11px]">
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded transition-all font-bold ${
                filterSeverity === sev ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div 
            key={alert.alert_id}
            className={`p-4 rounded-lg border font-mono text-xs transition-all flex items-center justify-between ${
              alert.resolved
                ? 'bg-slate-950/60 border-slate-800 opacity-60'
                : alert.severity === 'CRITICAL'
                ? 'bg-red-950/80 border-red-600 shadow-xl'
                : 'bg-slate-900 border-amber-600/60'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  alert.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'
                }`}>
                  {alert.severity}
                </span>
                <span className="font-bold text-sm text-slate-100">{alert.title}</span>
                <span className="text-slate-500 text-[10px]">[{alert.alert_id}]</span>
              </div>
              <p className="text-slate-300">{alert.description}</p>
              <div className="text-slate-500 text-[10px]">
                Timestamp: {alert.timestamp} | Coords: {alert.latitude}, {alert.longitude}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!alert.acknowledged && (
                <button 
                  onClick={() => actions.acknowledgeAlert(alert.alert_id)}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded font-bold"
                >
                  ACKNOWLEDGE
                </button>
              )}
              {!alert.resolved && (
                <button 
                  onClick={() => actions.resolveAlert(alert.alert_id)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded font-bold flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>RESOLVE</span>
                </button>
              )}
              <button 
                onClick={() => actions.setActivePage('dashboard')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded border border-slate-700 font-bold"
              >
                VIEW ON MAP
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
