import React, { useState } from 'react';
import { Video, Camera, Maximize2, Settings, Layers, ShieldCheck } from 'lucide-react';
import { VideoPanel } from '../components/video/VideoPanel';

export const LiveVideoPage: React.FC = () => {
  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Video className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">RGB & THERMAL DUAL-STREAM VIDEO MATRIX</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <span className="bg-sky-950 text-sky-300 border border-sky-600 px-2 py-0.5 rounded font-mono text-[10px]">
            RTSP / WebRTC Stream Ingestion Pipeline
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Main Feed Panel 1 */}
        <div className="space-y-2">
          <div className="font-mono text-xs text-slate-400 flex items-center justify-between">
            <span>PRIMARY RGB VISUAL CAMERA FEED</span>
            <span className="text-emerald-400 font-bold">1080p @ 30 FPS</span>
          </div>
          <VideoPanel />
        </div>

        {/* Main Feed Panel 2 */}
        <div className="space-y-2">
          <div className="font-mono text-xs text-slate-400 flex items-center justify-between">
            <span>FLIR RADIOMETRIC THERMAL FEED</span>
            <span className="text-amber-400 font-bold">640x512 @ 30 FPS</span>
          </div>
          <VideoPanel />
        </div>
      </div>
    </div>
  );
};
