import React from 'react';
import { useGCSStore, actions } from '../store/gcsStore';
import { History, Calendar, CheckCircle2, PlayCircle } from 'lucide-react';

export const MissionHistoryPage: React.FC = () => {
  const store = useGCSStore();
  const missions = store.missions;

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">HISTORICAL FLIGHT & MISSION LOGS</span>
        </div>
        <span className="text-slate-400 font-mono text-xs">Total Recorded Missions: {missions.length}</span>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden font-mono text-xs shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <th className="p-3">MISSION ID</th>
              <th className="p-3">MISSION NAME</th>
              <th className="p-3">PATTERN</th>
              <th className="p-3">AREA (KM²)</th>
              <th className="p-3">COVERAGE</th>
              <th className="p-3">STATUS</th>
              <th className="p-3">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {missions.map((m) => (
              <tr key={m.mission_id} className="hover:bg-slate-850 transition-colors">
                <td className="p-3 font-bold text-sky-400">{m.mission_id}</td>
                <td className="p-3 font-semibold text-slate-200">{m.name}</td>
                <td className="p-3 text-slate-400">{m.pattern}</td>
                <td className="p-3 text-slate-300">{m.area_sq_km} km²</td>
                <td className="p-3 font-bold text-emerald-400">{m.coverage_pct}%</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    m.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-200 border border-emerald-700' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {m.status}
                  </span>
                </td>
                <td className="p-3">
                  <button 
                    onClick={() => actions.setActivePage('mission_replay')}
                    className="bg-sky-700 hover:bg-sky-600 text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>REPLAY</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
