import React, { useState } from 'react';
import { Eye, Flame, Layers, Maximize2, RefreshCw, Camera } from 'lucide-react';

export const VideoPanel: React.FC = () => {
  const [mode, setMode] = useState<'RGB' | 'THERMAL' | 'SPLIT' | 'FUSED'>('FUSED');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex flex-col gap-2 select-none">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-sky-400" />
          <span className="font-bold text-xs text-slate-200 tracking-wider">LIVE CAMERA FEED</span>
          <span className="bg-amber-950 text-amber-300 border border-amber-600/60 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
            SIMULATION
          </span>
        </div>

        {/* View Mode Selectors */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded border border-slate-800 text-[10px] font-mono">
          {(['RGB', 'THERMAL', 'SPLIT', 'FUSED'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2 py-0.5 rounded transition-all ${
                mode === m ? 'bg-sky-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Video Stream Container */}
      <div className="relative w-full h-48 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden flex items-center justify-center">
        {/* Synthetic Video Feed Gradient Simulation */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${
          mode === 'THERMAL' 
            ? 'bg-gradient-to-tr from-purple-950 via-red-950 to-amber-900 opacity-90' 
            : mode === 'FUSED'
            ? 'bg-gradient-to-br from-slate-950 via-sky-950 to-indigo-950'
            : 'bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900'
        }`}>
          {/* Grid crosshair lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30" />
        </div>

        {/* AI Bounding Box Overlay #1 - Survivor */}
        <div className="absolute top-10 left-12 border-2 border-red-500 bg-red-500/10 px-2 py-1 rounded shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse">
          <div className="bg-red-600 text-white font-mono text-[9px] font-bold px-1 rounded-sm leading-tight flex items-center gap-1">
            <span>PERSON</span>
            <span>94%</span>
          </div>
          <div className="text-[9px] font-mono text-red-200 mt-1">RGB + THERMAL</div>
        </div>

        {/* AI Bounding Box Overlay #2 - Fire / Smoke */}
        <div className="absolute bottom-8 right-16 border-2 border-amber-500 bg-amber-500/10 px-2 py-1 rounded shadow-[0_0_15px_rgba(245,158,11,0.5)]">
          <div className="bg-amber-600 text-white font-mono text-[9px] font-bold px-1 rounded-sm leading-tight flex items-center gap-1">
            <span>FIRE HAZARD</span>
            <span>89%</span>
          </div>
          <div className="text-[9px] font-mono text-amber-200 mt-1">THERMAL HOTSPOT</div>
        </div>

        {/* Center Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <div className="w-8 h-8 border border-sky-400/50 rounded-full flex items-center justify-center">
            <div className="w-1 h-1 bg-sky-400 rounded-full" />
          </div>
        </div>

        {/* Bottom Status Overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2 py-1 rounded backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-bold">LIVE STREAM [RTSP READY]</span>
            <span>1080p @ 30fps</span>
          </div>
          <div>MODE: <span className="text-sky-400 font-bold">{mode}</span></div>
        </div>
      </div>
    </div>
  );
};
