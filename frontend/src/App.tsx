import React, { useEffect } from 'react';
import { useGCSStore, actions } from './store/gcsStore';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/layout/Sidebar';

import { DashboardPage } from './pages/Dashboard';
import { LiveMapPage } from './pages/LiveMap';
import { MissionPlannerPage } from './pages/MissionPlanner';
import { LiveVideoPage } from './pages/LiveVideo';
import { AIDetectionsPage } from './pages/AIDetections';
import { SurvivorsPage } from './pages/Survivors';
import { HazardsPage } from './pages/Hazards';
import { AlertsPage } from './pages/Alerts';
import { TelemetryPage } from './pages/TelemetryPage';
import { CommunicationsPage } from './pages/Communications';
import { EdgeAIPage } from './pages/EdgeAI';
import { MissionHistoryPage } from './pages/MissionHistory';
import { MissionReplayPage } from './pages/MissionReplay';
import { ReportsPage } from './pages/Reports';
import { SettingsPage } from './pages/Settings';

export const App: React.FC = () => {
  const store = useGCSStore();

  useEffect(() => {
    // 1. Fetch initial DB snapshot
    actions.fetchInitialData();

    // 2. Connect WebSocket
    actions.initWebSocket();
  }, []);

  const renderActivePage = () => {
    switch (store.activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'live_map':
        return <LiveMapPage />;
      case 'mission_planner':
        return <MissionPlannerPage />;
      case 'live_video':
        return <LiveVideoPage />;
      case 'ai_detections':
        return <AIDetectionsPage />;
      case 'survivors':
        return <SurvivorsPage />;
      case 'hazards':
        return <HazardsPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'telemetry':
        return <TelemetryPage />;
      case 'communications':
        return <CommunicationsPage />;
      case 'edge_ai':
        return <EdgeAIPage />;
      case 'mission_history':
        return <MissionHistoryPage />;
      case 'mission_replay':
        return <MissionReplayPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 bg-slate-950 overflow-hidden relative">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};
