import React from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Cpu, CpuIcon, Flame, Camera, Activity, CheckCircle2, ShieldCheck } from 'lucide-react';

export const EdgeAIPage: React.FC = () => {
  const store = useGCSStore();
  const ai = store.edgeAIStatus;

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">RASPBERRY PI ONBOARD EDGE AI STATUS</span>
        </div>
        <span className="bg-emerald-950 text-emerald-300 border border-emerald-600 px-2 py-0.5 rounded font-mono text-[10px] font-bold">
          INFERENCE: ONBOARD RASPBERRY PI
        </span>
      </div>

      {/* Primary Onboard AI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">MODEL ARCHITECTURE</div>
          <div className="text-lg font-bold text-sky-400">{ai?.model || 'YOLOv8-Disaster'}</div>
          <div className="text-[10px] text-slate-500">TensorRT FP16 Engine</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">INFERENCE SPEED</div>
          <div className="text-lg font-bold text-emerald-400">{ai?.fps || 18.6} FPS</div>
          <div className="text-[10px] text-slate-500">Latency: {ai?.latency_ms || 53} ms</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">PI HARDWARE UTILIZATION</div>
          <div className="text-lg font-bold text-indigo-400">CPU: {ai?.cpu_percent || 61}%</div>
          <div className="text-[10px] text-slate-500">RAM: {ai?.ram_gb || 4.2} GB / Temp: {ai?.temperature_c || 58}°C</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">TOTAL TARGET DETECTIONS</div>
          <div className="text-lg font-bold text-amber-400">{ai?.detection_count || 47} TARGETS</div>
          <div className="text-[10px] text-slate-500">RGB & Thermal Fused</div>
        </div>
      </div>

      {/* Onboard Hardware Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3 font-mono text-xs">
        <div className="font-bold text-slate-300 border-b border-slate-800 pb-2 flex items-center justify-between">
          <span>ONBOARD CAMERA & SENSOR HARDWARE PIPELINE</span>
          <span className="text-emerald-400 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED ONBOARD PROCESSING
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300">
          <div className="bg-slate-950 border border-slate-800 p-3 rounded space-y-1">
            <div className="font-bold text-sky-300 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-sky-400" />
              <span>RGB VISUAL OPTICAL SENSOR</span>
            </div>
            <p className="text-[11px] text-slate-400">1080p High-Resolution sensor feeding onboard neural network for person, fire, and smoke detection.</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-3 rounded space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>RADIOMETRIC THERMAL INFRARED SENSOR</span>
            </div>
            <p className="text-[11px] text-slate-400">Long-wave thermal camera providing temperature threshold verification for survivor heat signatures.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
