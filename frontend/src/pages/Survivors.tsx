import React, { useState } from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Survivor } from '../types';
import { HeartPulse, AlertTriangle, ShieldCheck, CheckCircle2, UserCheck, Bot, ExternalLink } from 'lucide-react';

export const SurvivorsPage: React.FC = () => {
  const store = useGCSStore();
  const survivors = store.survivors;
  const [selected, setSelected] = useState<Survivor | null>(survivors[0] || null);

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-red-400" />
          <span className="font-bold text-sm text-slate-100">SURVIVOR RECOVERY & AI PRIORITIZATION MATRIX</span>
        </div>
        <div className="flex items-center gap-2 text-red-400 font-mono text-xs">
          <Bot className="w-4 h-4" />
          <span>AI-ASSISTED RESCUE DECISION SUPPORT</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Survivors List */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2 font-mono text-xs">
          <div className="font-bold text-slate-300 border-b border-slate-800 pb-2">
            SURVIVOR QUEUE ({survivors.length})
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {survivors.map((s) => (
              <div 
                key={s.survivor_id}
                onClick={() => setSelected(s)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selected?.survivor_id === s.survivor_id
                    ? 'bg-red-950/80 border-red-500 shadow-lg'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-red-400 text-sm">{s.survivor_id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    s.priority === 'CRITICAL' ? 'bg-red-900 text-red-100' : 'bg-amber-900 text-amber-100'
                  }`}>
                    {s.priority} ({s.ai_score} PTS)
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Confidence: <strong className="text-emerald-400">{Math.round(s.confidence * 100)}%</strong>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Lat: {s.latitude}, Lon: {s.longitude}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Detailed Survivor Profile Card & Decision Support */}
        {selected ? (
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-bold text-red-400 flex items-center gap-2">
                  <span>{selected.survivor_id}</span>
                  <span className="text-xs bg-red-950 border border-red-700 text-red-200 px-2 py-0.5 rounded">
                    {selected.priority} PRIORITY QUEUE
                  </span>
                </h2>
                <p className="text-slate-400 text-xs mt-0.5">AI-Calculated Priority Score: {selected.ai_score} / 100</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1 rounded font-bold">
                  STATUS: {selected.status}
                </span>
              </div>
            </div>

            {/* Sensor Confirmation Flags */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded border font-mono ${
                selected.rgb_confirmed ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}>
                <div className="text-[10px] text-slate-400">RGB OPTICAL CAMERA</div>
                <div className="font-bold text-sm">{selected.rgb_confirmed ? 'CONFIRMED (HUMAN SHAPE)' : 'UNCONFIRMED'}</div>
              </div>

              <div className={`p-3 rounded border font-mono ${
                selected.thermal_confirmed ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}>
                <div className="text-[10px] text-slate-400">RADIOMETRIC THERMAL CAMERA</div>
                <div className="font-bold text-sm">{selected.thermal_confirmed ? 'CONFIRMED (HEAT SIGNATURE)' : 'UNCONFIRMED'}</div>
              </div>
            </div>

            {/* Location Coordinates */}
            <div className="bg-slate-950 border border-slate-800 rounded p-3 space-y-1">
              <div className="text-[11px] text-slate-400 font-bold">TARGET GEOGRAPHIC COORDINATES</div>
              <div className="text-sm font-bold text-sky-300">
                LATITUDE: {selected.latitude.toFixed(6)} | LONGITUDE: {selected.longitude.toFixed(6)}
              </div>
            </div>

            {/* AI Recommendation Alert */}
            <div className="bg-amber-950/80 border border-amber-600 rounded p-3 space-y-1 text-amber-200">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <Bot className="w-4 h-4" />
                <span>AI-ASSISTED DECISION RECOMMENDATION</span>
              </div>
              <p className="text-xs leading-relaxed">{selected.action_recommendation}</p>
              <div className="text-[10px] text-amber-400/80 italic pt-1">
                * Note: Recommendation is computed via multi-sensor confidence algorithms to assist commander triage. It does not replace medical field evaluation.
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button className="bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-2 rounded shadow flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span>DISPATCH RESCUE SQUAD</span>
              </button>
              <button className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-2 rounded border border-slate-700">
                DROP EMERGENCY PAYLOAD
              </button>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5 flex items-center justify-center text-slate-500 font-mono text-xs">
            Select a survivor from the queue to view details.
          </div>
        )}
      </div>
    </div>
  );
};
