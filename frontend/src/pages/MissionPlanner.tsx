import React, { useState } from 'react';
import { useGCSStore, actions } from '../store/gcsStore';
import { api } from '../services/api';
import { Compass, Play, Pause, RotateCcw, AlertOctagon, Upload, CheckCircle2, Sliders, Layers } from 'lucide-react';
import { GCSMap } from '../components/map/GCSMap';

export const MissionPlannerPage: React.FC = () => {
  const store = useGCSStore();
  const [missionName, setMissionName] = useState('Sector 4 Lawnmower Grid Search');
  const [pattern, setPattern] = useState('Grid / Lawn Mower');
  const [altitude, setAltitude] = useState(35);
  const [speed, setSpeed] = useState(8);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const activeMission = store.activeMission;

  const handleCreateMission = async () => {
    setLoading(true);
    try {
      const defaultPolygon = [
        [18.5260, 73.8530],
        [18.5260, 73.8590],
        [18.5200, 73.8590],
        [18.5200, 73.8530]
      ];
      await api.createMission({
        name: missionName,
        pattern,
        altitude,
        speed,
        polygon_coords: defaultPolygon
      });
      await actions.fetchInitialData();
      setStatusMsg('New search mission created and uploaded to drone flight controller!');
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg(`Failed to create mission: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    await api.startMission();
    await actions.fetchInitialData();
  };

  const handlePause = async () => {
    await api.pauseMission();
    await actions.fetchInitialData();
  };

  const handleAbort = async () => {
    await api.abortMission();
    await actions.fetchInitialData();
  };

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">AUTONOMOUS SEARCH & RESCUE MISSION PLANNER</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleStart}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded font-bold flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>START MISSION</span>
          </button>
          <button 
            onClick={handlePause}
            className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded font-bold flex items-center gap-1.5"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>PAUSE</span>
          </button>
          <button 
            onClick={handleAbort}
            className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded font-bold flex items-center gap-1.5"
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>ABORT & RTL</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-sky-950 border border-sky-600 text-sky-200 px-4 py-2 rounded font-mono text-xs animate-fade-in">
          {statusMsg}
        </div>
      )}

      {/* Main Grid: Parameters Drawer (1/3) + Map Preview (2/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Mission Configuration Drawer */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-4 font-mono text-xs">
          <div className="font-bold text-sm text-sky-400 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Sliders className="w-4 h-4" />
            <span>PATTERN & FLIGHT PARAMETERS</span>
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 text-[11px]">MISSION NAME</label>
            <input 
              type="text" 
              value={missionName} 
              onChange={e => setMissionName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-slate-400 text-[11px]">SEARCH PATTERN</label>
            <select 
              value={pattern} 
              onChange={e => setPattern(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option>Grid / Lawn Mower</option>
              <option>Perimeter / Boundary</option>
              <option>Custom Waypoints</option>
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>TARGET ALTITUDE</span>
              <span className="text-sky-300 font-bold">{altitude} meters</span>
            </div>
            <input 
              type="range" min="10" max="100" value={altitude} 
              onChange={e => setAltitude(Number(e.target.value))}
              className="w-full accent-sky-500" 
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>FLIGHT SPEED</span>
              <span className="text-emerald-300 font-bold">{speed} m/s</span>
            </div>
            <input 
              type="range" min="2" max="15" value={speed} 
              onChange={e => setSpeed(Number(e.target.value))}
              className="w-full accent-emerald-500" 
            />
          </div>

          <button
            onClick={handleCreateMission}
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 rounded shadow transition-all flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>GENERATE & UPLOAD WAYPOINTS</span>
          </button>

          {/* Active Mission Metrics Box */}
          {activeMission && (
            <div className="bg-slate-950 border border-slate-800 rounded p-3 space-y-2 mt-4">
              <div className="font-bold text-slate-300 border-b border-slate-800 pb-1 text-[11px]">
                ACTIVE MISSION STATS
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>STATUS: <strong className="text-emerald-400">{activeMission.status}</strong></div>
                <div>AREA: <strong>{activeMission.area_sq_km} km²</strong></div>
                <div>COVERAGE: <strong className="text-sky-400">{activeMission.coverage_pct}%</strong></div>
                <div>DISTANCE: <strong>{activeMission.distance_km} km</strong></div>
                <div>WAYPOINTS: <strong>{activeMission.waypoint_count}</strong></div>
                <div>PATTERN: <strong className="truncate">{activeMission.pattern}</strong></div>
              </div>
            </div>
          )}
        </div>

        {/* Map Preview Container */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-2 h-[500px]">
          <GCSMap height="h-full" />
        </div>
      </div>
    </div>
  );
};
