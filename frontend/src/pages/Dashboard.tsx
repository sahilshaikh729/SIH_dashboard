import React, { useState } from 'react';
import { useGCSStore, actions } from '../store/gcsStore';
import { GCSMap } from '../components/map/GCSMap';
import { VideoPanel } from '../components/video/VideoPanel';
import { SimulatorPanel } from '../components/simulator/SimulatorPanel';
import { Survivor, Hazard } from '../types';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { HeartPulse, Flame, ShieldAlert, Activity, Navigation, CheckCircle2, AlertOctagon } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const store = useGCSStore();
  const [selectedSurvivor, setSelectedSurvivor] = useState<Survivor | null>(null);
  const [selectedHazard, setSelectedHazard] = useState<Hazard | null>(null);

  const telemetry = store.latestTelemetry;
  const history = store.telemetryHistory.slice(-30);
  const unrescuedSurvivors = store.survivors.filter(s => s.status === 'UNRESCUED');
  const activeAlerts = store.alerts.filter(a => !a.resolved).slice(0, 5);

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      {/* Top row split: Large Center Map (2/3) + Right Side Video & Simulator Controls (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[560px]">
        {/* Main Center Map */}
        <div className="lg:col-span-2 flex flex-col bg-slate-900 border border-slate-800 rounded-lg p-2 relative">
          <div className="flex items-center justify-between px-2 py-1 mb-1 font-mono text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-sky-400" />
              <span className="font-bold text-slate-200">TACTICAL SITUATION MAP</span>
              <span className="text-[10px] text-slate-500 font-normal">SECTOR 4 FLOOD ZONE</span>
            </div>
            <div className="flex items-center gap-3">
              <span>LAT: <strong className="text-sky-300">{telemetry?.latitude?.toFixed(5) || '18.52345'}</strong></span>
              <span>LON: <strong className="text-sky-300">{telemetry?.longitude?.toFixed(5) || '73.85621'}</strong></span>
            </div>
          </div>
          <GCSMap 
            height="h-full" 
            onSelectSurvivor={(s) => setSelectedSurvivor(s)}
            onSelectHazard={(h) => setSelectedHazard(h)}
          />
        </div>

        {/* Right Side Panel: Live Video Feed + Simulator Controls */}
        <div className="flex flex-col gap-3 overflow-y-auto">
          <VideoPanel />
          <SimulatorPanel />
        </div>
      </div>

      {/* Selected Marker Detail Modal Drawer */}
      {selectedSurvivor && (
        <div className="bg-red-950/90 border border-red-600 rounded-lg p-4 font-mono text-xs flex items-center justify-between text-red-100 shadow-xl animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-sm text-red-300">
              <HeartPulse className="w-5 h-5 text-red-400" />
              <span>SURVIVOR DETAILS: {selectedSurvivor.survivor_id}</span>
              <span className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px]">
                {selectedSurvivor.priority} PRIORITY ({selectedSurvivor.ai_score} PTS)
              </span>
            </div>
            <p>Confidence: <strong>{Math.round(selectedSurvivor.confidence * 100)}%</strong> | RGB: {selectedSurvivor.rgb_confirmed ? 'CONFIRMED' : 'NO'} | Thermal: {selectedSurvivor.thermal_confirmed ? 'CONFIRMED' : 'NO'}</p>
            <p className="text-slate-300">Location: {selectedSurvivor.latitude}, {selectedSurvivor.longitude}</p>
            <p className="text-amber-300 italic">AI Recommendation: {selectedSurvivor.action_recommendation}</p>
          </div>
          <button 
            onClick={() => setSelectedSurvivor(null)}
            className="bg-red-800 hover:bg-red-700 text-white px-3 py-1.5 rounded font-bold"
          >
            CLOSE
          </button>
        </div>
      )}

      {/* Bottom Dashboard Grid: Telemetry Charts (1/3) + Survivor Priority List (1/3) + Recent Alerts (1/3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Telemetry Live Trend Charts */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between font-mono text-xs border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-2 text-sky-400 font-bold">
              <Activity className="w-4 h-4" />
              <span>TELEMETRY TRENDS</span>
            </div>
            <span className="text-[10px] text-slate-500">1Hz REALTIME</span>
          </div>

          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="timestamp" hide />
                <YAxis domain={[0, 60]} textAnchor="end" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '11px' }} />
                <Line type="monotone" dataKey="altitude" stroke="#38bdf8" strokeWidth={2} dot={false} name="Altitude (m)" />
                <Line type="monotone" dataKey="speed" stroke="#10b981" strokeWidth={1.5} dot={false} name="Speed (m/s)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between font-mono text-[10px] text-slate-400 pt-1 border-t border-slate-800/60">
            <span>Blue: Altitude (m)</span>
            <span>Green: Speed (m/s)</span>
          </div>
        </div>

        {/* Card 2: Survivor Priority List */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between font-mono text-xs border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-2 text-red-400 font-bold">
              <HeartPulse className="w-4 h-4" />
              <span>SURVIVOR PRIORITY QUEUE</span>
            </div>
            <span className="bg-red-950 text-red-300 border border-red-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
              {unrescuedSurvivors.length} UNRESCUED
            </span>
          </div>

          <div className="space-y-1.5 max-h-44 overflow-y-auto font-mono text-xs">
            {unrescuedSurvivors.map((surv) => (
              <div 
                key={surv.survivor_id}
                onClick={() => setSelectedSurvivor(surv)}
                className="bg-slate-950 border border-slate-800 hover:border-red-600/60 p-2 rounded flex items-center justify-between cursor-pointer transition-all"
              >
                <div>
                  <div className="font-bold text-red-400 flex items-center gap-1.5">
                    <span>{surv.survivor_id}</span>
                    <span className="text-[10px] bg-red-900/60 text-red-200 px-1 rounded">{surv.priority}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Conf: {Math.round(surv.confidence * 100)}% | Score: {surv.ai_score}
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    actions.setActivePage('survivors');
                  }}
                  className="bg-red-800/80 hover:bg-red-700 text-white text-[10px] px-2 py-1 rounded font-bold"
                >
                  DISPATCH
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Recent Critical Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between font-mono text-xs border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <ShieldAlert className="w-4 h-4" />
              <span>RECENT ALERTS</span>
            </div>
            <button 
              onClick={() => actions.setActivePage('alerts')}
              className="text-[10px] text-sky-400 hover:underline"
            >
              VIEW ALL ({store.alerts.length})
            </button>
          </div>

          <div className="space-y-1.5 max-h-44 overflow-y-auto font-mono text-xs">
            {activeAlerts.map((alert) => (
              <div 
                key={alert.alert_id}
                className="bg-slate-950 border border-slate-800 p-2 rounded flex items-start justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-slate-200 text-[11px] flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${alert.severity === 'CRITICAL' ? 'bg-red-500 animate-ping' : 'bg-amber-500'}`} />
                    <span>{alert.title}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[200px]">
                    {alert.description}
                  </div>
                </div>
                <button 
                  onClick={() => actions.acknowledgeAlert(alert.alert_id)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-slate-700"
                >
                  ACK
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
