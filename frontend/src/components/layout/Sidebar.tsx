import React from 'react';
import { useGCSStore, actions } from '../../store/gcsStore';
import { NavPage } from '../../types';
import { 
  LayoutDashboard, Map, Compass, Video, Eye, HeartPulse, 
  Flame, ShieldAlert, Activity, Wifi, Cpu, History, 
  PlayCircle, FileText, Settings 
} from 'lucide-react';

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: string;
}

export const Sidebar: React.FC = () => {
  const store = useGCSStore();

  const criticalAlerts = store.alerts.filter(a => a.severity === 'CRITICAL' && !a.resolved).length;
  const survivorCount = store.survivors.filter(s => s.status === 'UNRESCUED').length;
  const hazardCount = store.hazards.filter(h => h.status === 'ACTIVE').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live_map', label: 'Live Map', icon: Map },
    { id: 'mission_planner', label: 'Mission Planner', icon: Compass },
    { id: 'live_video', label: 'Live Video', icon: Video },
    { id: 'ai_detections', label: 'AI Detections', icon: Eye },
    { id: 'survivors', label: 'Survivors', icon: HeartPulse, badge: survivorCount, badgeColor: 'bg-red-600' },
    { id: 'hazards', label: 'Hazards', icon: Flame, badge: hazardCount, badgeColor: 'bg-amber-600' },
    { id: 'alerts', label: 'Alerts', icon: ShieldAlert, badge: criticalAlerts, badgeColor: 'bg-red-600' },
    { id: 'telemetry', label: 'Telemetry', icon: Activity },
    { id: 'communications', label: 'Communications', icon: Wifi },
    { id: 'edge_ai', label: 'Edge AI', icon: Cpu },
    { id: 'mission_history', label: 'Mission History', icon: History },
    { id: 'mission_replay', label: 'Mission Replay', icon: PlayCircle },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-56 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none overflow-y-auto">
      <div className="p-2 space-y-1">
        <div className="px-3 py-2 text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">
          NAVIGATION MENU
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = store.activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => actions.setActivePage(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-sky-900/60 border border-sky-600/50 text-sky-200 shadow font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold text-white ${item.badgeColor || 'bg-slate-700'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer system status summary */}
      <div className="p-3 m-2 bg-slate-950/80 border border-slate-800 rounded-lg text-[11px]">
        <div className="flex items-center justify-between text-slate-400 mb-1 font-mono text-[10px]">
          <span>GCS BACKEND</span>
          <span className="text-emerald-400 font-bold">ONLINE</span>
        </div>
        <div className="text-slate-500 text-[10px] font-mono truncate">
          http://localhost:8000
        </div>
      </div>
    </aside>
  );
};
