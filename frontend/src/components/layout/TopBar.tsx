import React, { useState, useEffect } from 'react';
import { useGCSStore, actions } from '../../store/gcsStore';
import { 
  Wifi, WifiOff, BatteryCharging, Satellite, ShieldAlert, 
  Compass, Radio, AlertTriangle, Activity, Cpu, Clock 
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const store = useGCSStore();
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const drone = store.droneStatus;
  const telemetry = store.latestTelemetry;
  const criticalCount = store.alerts.filter(a => a.severity === 'CRITICAL' && !a.resolved).length;

  const isConnected = store.connectionState === 'CONNECTED' && !store.isStale;

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 flex flex-col z-30 sticky top-0">
      {/* Top Banner Alert on Connection Loss */}
      {store.commLossWarning && (
        <div className="bg-red-950 border-b border-red-600 px-4 py-1.5 flex items-center justify-between text-xs text-red-200 font-mono animate-pulse">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{store.commLossWarning}</span>
          </div>
          <span className="bg-red-900/80 px-2 py-0.5 rounded border border-red-700 font-bold">STALE TELEMETRY DATA</span>
        </div>
      )}

      <div className="h-14 px-4 flex items-center justify-between gap-3 text-xs">
        {/* Left: Brand & Drone Identifier */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-sky-950/80 border border-sky-600/50 px-3 py-1.5 rounded-lg shadow-sm">
            <Radio className="w-4 h-4 text-sky-400 animate-pulse" />
            <div>
              <div className="font-bold tracking-wider text-sky-300 text-sm leading-none">DISASTER GCS</div>
              <div className="text-[10px] text-sky-500 font-mono">DRONE-01 ALPHA</div>
            </div>
          </div>

          {/* Mode Indicator: LIVE vs SIMULATION */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-md border border-slate-700">
            <button
              onClick={() => actions.setSimulationMode(true)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                store.isSimulationMode 
                  ? 'bg-amber-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SIMULATION
            </button>
            <button
              onClick={() => actions.setSimulationMode(false)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                !store.isSimulationMode 
                  ? 'bg-emerald-600 text-white font-bold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              LIVE (Pi)
            </button>
          </div>
        </div>

        {/* Center: Live Telemetry Telemetry Metrics Pill Cluster */}
        <div className="hidden lg:flex items-center gap-3 bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-lg font-mono">
          {/* Connection Status */}
          <div className="flex items-center gap-1.5">
            {isConnected ? (
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Wifi className="w-3.5 h-3.5" />
                <span>CONNECTED</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-red-400 font-semibold animate-pulse">
                <WifiOff className="w-3.5 h-3.5" />
                <span>DISCONNECTED</span>
              </span>
            )}
          </div>

          <div className="w-px h-4 bg-slate-800" />

          {/* Flight Mode */}
          <div className="flex items-center gap-1 text-slate-300">
            <span className="text-slate-500 text-[10px]">MODE:</span>
            <span className="font-bold text-sky-400">{telemetry?.flight_mode || drone?.flight_mode || 'AUTO'}</span>
          </div>

          <div className="w-px h-4 bg-slate-800" />

          {/* GPS Satellites */}
          <div className="flex items-center gap-1 text-slate-300">
            <Satellite className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-bold">{telemetry?.gps_satellites ?? drone?.gps_satellites ?? 0}</span>
            <span className="text-slate-500 text-[10px]">SAT</span>
          </div>

          <div className="w-px h-4 bg-slate-800" />

          {/* Battery Status Bar */}
          <div className="flex items-center gap-1.5">
            <BatteryCharging className={`w-3.5 h-3.5 ${
              (telemetry?.battery ?? 100) < 20 ? 'text-red-500 animate-bounce' : 'text-emerald-400'
            }`} />
            <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
              <div 
                className={`h-full transition-all duration-500 ${
                  (telemetry?.battery ?? 100) < 20 ? 'bg-red-500' : (telemetry?.battery ?? 100) < 40 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${telemetry?.battery ?? 0}%` }}
              />
            </div>
            <span className="font-bold">{telemetry?.battery ?? drone?.battery ?? 0}%</span>
          </div>

          <div className="w-px h-4 bg-slate-800" />

          {/* Altitude & Speed */}
          <div className="flex items-center gap-2 text-slate-300">
            <span>ALT: <strong className="text-slate-100">{telemetry?.altitude?.toFixed(1) ?? '0.0'}m</strong></span>
            <span>SPD: <strong className="text-slate-100">{telemetry?.speed?.toFixed(1) ?? '0.0'}m/s</strong></span>
          </div>
        </div>

        {/* Right: Mission State, Critical Alerts Counter & Clock */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Active Mission Badge */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded border border-slate-700 text-[11px]">
            <span className="text-slate-400">MISSION:</span>
            <span className="font-bold text-emerald-400 tracking-wide uppercase">
              {store.activeMission ? store.activeMission.status : 'SEARCHING'}
            </span>
          </div>

          {/* Critical Alerts Badge */}
          <button 
            onClick={() => actions.setActivePage('alerts')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold transition-all ${
              criticalCount > 0
                ? 'bg-red-950 border-red-600 text-red-200 animate-pulse'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            <span>ALERTS: {criticalCount}</span>
          </button>

          {/* Clock */}
          <div className="hidden md:flex items-center gap-1.5 text-slate-400 font-mono text-[11px] bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{currentTime}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
