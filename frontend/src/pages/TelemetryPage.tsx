import React from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Activity, Battery, Satellite, Gauge, Compass, Zap, Radio } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

export const TelemetryPage: React.FC = () => {
  const store = useGCSStore();
  const t = store.latestTelemetry;
  const history = store.telemetryHistory.slice(-50);

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">PRIMARY FLIGHT DISPLAY & TELEMETRY GAUGES</span>
        </div>
        <span className="text-slate-400 font-mono text-xs">MAVLink Stream Ingestion • 100Hz Local Loop</span>
      </div>

      {/* Primary Flight Meters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">ALTITUDE</div>
          <div className="text-xl font-bold text-sky-400">{t?.altitude?.toFixed(1) || '0.0'} m</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">GROUND SPEED</div>
          <div className="text-xl font-bold text-emerald-400">{t?.speed?.toFixed(1) || '0.0'} m/s</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">HEADING</div>
          <div className="text-xl font-bold text-indigo-400">{t?.heading?.toFixed(0) || '0'}°</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">BATTERY</div>
          <div className="text-xl font-bold text-amber-400">{t?.battery || 0}% ({t?.voltage || 24.0}V)</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">ATTITUDE (R / P / Y)</div>
          <div className="text-sm font-bold text-slate-200">{t?.roll || 0}° / {t?.pitch || 0}° / {t?.yaw || 0}°</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">GPS SATELLITES</div>
          <div className="text-xl font-bold text-sky-400">{t?.gps_satellites || 0} FIX</div>
        </div>
      </div>

      {/* Historical Telemetry Recharts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2 font-mono text-xs">
          <div className="font-bold text-slate-300 border-b border-slate-800 pb-2">ALTITUDE & SPEED PROFILE</div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="timestamp" hide />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '11px' }} />
                <Line type="monotone" dataKey="altitude" stroke="#38bdf8" strokeWidth={2} dot={false} name="Altitude (m)" />
                <Line type="monotone" dataKey="speed" stroke="#10b981" strokeWidth={2} dot={false} name="Speed (m/s)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-2 font-mono text-xs">
          <div className="font-bold text-slate-300 border-b border-slate-800 pb-2">BATTERY DRAIN & RSSI SIGNAL</div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="timestamp" hide />
                <YAxis domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '11px' }} />
                <Line type="monotone" dataKey="battery" stroke="#f59e0b" strokeWidth={2} dot={false} name="Battery (%)" />
                <Line type="monotone" dataKey="signal_rssi" stroke="#818cf8" strokeWidth={1.5} dot={false} name="RSSI (dBm)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
