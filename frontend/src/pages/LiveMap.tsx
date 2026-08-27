import React, { useState } from 'react';
import { GCSMap } from '../components/map/GCSMap';
import { Survivor, Hazard } from '../types';
import { Map, Layers, Navigation, HeartPulse, Flame, Info } from 'lucide-react';

export const LiveMapPage: React.FC = () => {
  const [selectedTarget, setSelectedTarget] = useState<Survivor | Hazard | null>(null);

  return (
    <div className="p-4 flex flex-col h-full font-sans space-y-3 overflow-hidden">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg shrink-0 font-mono text-xs">
        <div className="flex items-center gap-2">
          <Map className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">FULL SCREEN TACTICAL LIVE MAP</span>
        </div>
        <div className="text-slate-400 text-xs">
          Interactive GIS Tile Server • Multi-Layer Real-time Telemetry Overlay
        </div>
      </div>

      <div className="flex-1 relative">
        <GCSMap 
          height="h-full" 
          onSelectSurvivor={(s) => setSelectedTarget(s)}
          onSelectHazard={(h) => setSelectedTarget(h)}
        />
      </div>
    </div>
  );
};
