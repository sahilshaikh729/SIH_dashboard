import { useState, useEffect } from 'react';
import { 
  Telemetry, DroneStatus, Survivor, Hazard, Alert, Mission, 
  CommunicationStatus, EdgeAIStatus, NavPage 
} from '../types';
import { api } from '../services/api';
import { wsClient } from '../services/websocket';

// Global state container for react components
interface GCSState {
  activePage: NavPage;
  droneStatus: DroneStatus | null;
  latestTelemetry: Telemetry | null;
  telemetryHistory: Telemetry[];
  survivors: Survivor[];
  hazards: Hazard[];
  alerts: Alert[];
  missions: Mission[];
  activeMission: Mission | null;
  communicationStatus: CommunicationStatus | null;
  edgeAIStatus: EdgeAIStatus | null;
  connectionState: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED' | 'RECONNECTING';
  isStale: boolean;
  isSimulationMode: boolean;
  simulatorRunning: boolean;
  commLossWarning: string | null;
}

let globalState: GCSState = {
  activePage: 'dashboard',
  droneStatus: null,
  latestTelemetry: null,
  telemetryHistory: [],
  survivors: [],
  hazards: [],
  alerts: [],
  missions: [],
  activeMission: null,
  communicationStatus: null,
  edgeAIStatus: null,
  connectionState: 'CONNECTED',
  isStale: false,
  isSimulationMode: true,
  simulatorRunning: true,
  commLossWarning: null
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function useGCSStore() {
  const [state, setState] = useState<GCSState>(globalState);

  useEffect(() => {
    const listener = () => setState({ ...globalState });
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return state;
}

export const actions = {
  setActivePage: (page: NavPage) => {
    globalState.activePage = page;
    notify();
  },
  
  setSimulationMode: (enabled: boolean) => {
    globalState.isSimulationMode = enabled;
    notify();
  },

  fetchInitialData: async () => {
    try {
      const [drone, survivors, hazards, alerts, missions, comms, ai, history] = await Promise.all([
        api.getDroneStatus().catch(() => null),
        api.getSurvivors().catch(() => []),
        api.getHazards().catch(() => []),
        api.getAlerts().catch(() => []),
        api.getMissions().catch(() => []),
        api.getCommunicationStatus().catch(() => null),
        api.getEdgeAIStatus().catch(() => null),
        api.getTelemetryHistory(100).catch(() => [])
      ]);

      if (drone) globalState.droneStatus = drone;
      globalState.survivors = survivors;
      globalState.hazards = hazards;
      globalState.alerts = alerts;
      globalState.missions = missions;
      globalState.activeMission = missions.find(m => m.status === 'ACTIVE') || missions[0] || null;
      if (comms) globalState.communicationStatus = comms;
      if (ai) globalState.edgeAIStatus = ai;
      globalState.telemetryHistory = history;

      if (history.length > 0) {
        globalState.latestTelemetry = history[history.length - 1];
      }

      notify();
    } catch (err) {
      console.error('[GCS Store] Initial fetch error:', err);
    }
  },

  initWebSocket: () => {
    wsClient.connect();

    wsClient.onConnectionStatusChange((status) => {
      globalState.connectionState = status;
      if (status === 'DISCONNECTED') {
        globalState.isStale = true;
      }
      notify();
    });

    wsClient.subscribe('telemetry_update', (data: Telemetry) => {
      globalState.latestTelemetry = data;
      globalState.isStale = false;
      globalState.commLossWarning = null;
      globalState.connectionState = 'CONNECTED';
      
      // Update drone state
      if (globalState.droneStatus) {
        globalState.droneStatus.latitude = data.latitude;
        globalState.droneStatus.longitude = data.longitude;
        globalState.droneStatus.altitude = data.altitude;
        globalState.droneStatus.speed = data.speed;
        globalState.droneStatus.heading = data.heading;
        globalState.droneStatus.battery = data.battery;
        globalState.droneStatus.gps_satellites = data.gps_satellites;
        globalState.droneStatus.flight_mode = data.flight_mode;
        globalState.droneStatus.status = 'CONNECTED';
      }

      // Append to history buffer
      globalState.telemetryHistory = [...globalState.telemetryHistory.slice(-150), data];
      notify();
    });

    wsClient.subscribe('communication_lost', (data) => {
      globalState.connectionState = 'DISCONNECTED';
      globalState.isStale = true;
      globalState.commLossWarning = `CONNECTION LOST - Last known position: ${data.last_latitude?.toFixed(5)}, ${data.last_longitude?.toFixed(5)} (Bat: ${data.last_battery}%)`;
      if (globalState.droneStatus) globalState.droneStatus.status = 'DISCONNECTED';
      notify();
    });

    wsClient.subscribe('communication_restored', (data) => {
      globalState.connectionState = 'CONNECTED';
      globalState.isStale = false;
      globalState.commLossWarning = null;
      if (globalState.droneStatus) globalState.droneStatus.status = 'CONNECTED';
      notify();
    });

    wsClient.subscribe('survivor_detected', (survivor: Survivor) => {
      const idx = globalState.survivors.findIndex(s => s.survivor_id === survivor.survivor_id);
      if (idx >= 0) {
        globalState.survivors[idx] = survivor;
      } else {
        globalState.survivors = [survivor, ...globalState.survivors];
      }
      notify();
    });

    wsClient.subscribe('hazard_detected', (hazard: Hazard) => {
      const idx = globalState.hazards.findIndex(h => h.hazard_id === hazard.hazard_id);
      if (idx >= 0) {
        globalState.hazards[idx] = hazard;
      } else {
        globalState.hazards = [hazard, ...globalState.hazards];
      }
      notify();
    });

    wsClient.subscribe('alert_created', (alert: Alert) => {
      globalState.alerts = [alert, ...globalState.alerts];
      notify();
    });

    wsClient.subscribe('mission_started', (missionData) => {
      if (globalState.activeMission) {
        globalState.activeMission.status = 'ACTIVE';
      }
      notify();
    });
  },

  acknowledgeAlert: async (alertId: string) => {
    await api.acknowledgeAlert(alertId);
    globalState.alerts = globalState.alerts.map(a => a.alert_id === alertId ? { ...a, acknowledged: true } : a);
    notify();
  },

  resolveAlert: async (alertId: string) => {
    await api.resolveAlert(alertId);
    globalState.alerts = globalState.alerts.map(a => a.alert_id === alertId ? { ...a, resolved: true, acknowledged: true } : a);
    notify();
  }
};
