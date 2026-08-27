import React, { useState } from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Eye, Search, Filter, Cpu, CheckCircle } from 'lucide-react';

export const AIDetectionsPage: React.FC = () => {
  const store = useGCSStore();
  const [searchTerm, setSearchTerm] = useState('');

  const survivors = store.survivors.map(s => ({
    id: s.survivor_id,
    type: 'Person (Survivor)',
    confidence: s.confidence,
    latitude: s.latitude,
    longitude: s.longitude,
    source: s.rgb_confirmed && s.thermal_confirmed ? 'FUSED' : s.rgb_confirmed ? 'RGB' : 'THERMAL',
    severity: s.priority,
    status: s.status,
    time: s.detection_time || 'Just now'
  }));

  const hazards = store.hazards.map(h => ({
    id: h.hazard_id,
    type: h.category,
    confidence: h.confidence,
    latitude: h.latitude,
    longitude: h.longitude,
    source: 'THERMAL / VISION',
    severity: h.severity,
    status: h.status,
    time: h.timestamp || 'Just now'
  }));

  const allDetections = [...survivors, ...hazards].filter(d => 
    d.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">ONBOARD EDGE AI DETECTIONS LOG</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-2" />
            <input 
              type="text" 
              placeholder="Search target type or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded pl-8 pr-3 py-1 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>
      </div>

      {/* Detections Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden font-mono text-xs shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <th className="p-3">TARGET ID</th>
              <th className="p-3">TYPE</th>
              <th className="p-3">CONFIDENCE</th>
              <th className="p-3">LATITUDE, LONGITUDE</th>
              <th className="p-3">SENSOR SOURCE</th>
              <th className="p-3">SEVERITY</th>
              <th className="p-3">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {allDetections.map((det) => (
              <tr key={det.id} className="hover:bg-slate-850 transition-colors">
                <td className="p-3 font-bold text-sky-400">{det.id}</td>
                <td className="p-3 text-slate-200 font-semibold">{det.type}</td>
                <td className="p-3 font-bold text-emerald-400">{Math.round(det.confidence * 100)}%</td>
                <td className="p-3 text-slate-400">{det.latitude.toFixed(5)}, {det.longitude.toFixed(5)}</td>
                <td className="p-3">
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] border border-slate-700">
                    {det.source}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    det.severity === 'CRITICAL' ? 'bg-red-950 text-red-200 border border-red-700' : 'bg-amber-950 text-amber-200 border border-amber-700'
                  }`}>
                    {det.severity}
                  </span>
                </td>
                <td className="p-3 text-slate-300">{det.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
