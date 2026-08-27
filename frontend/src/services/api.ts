import { Telemetry, DroneStatus, Survivor, Hazard, Alert, Mission, CommunicationStatus, EdgeAIStatus } from '../types';

let BASE_URL = localStorage.getItem('gcs_backend_url') || 'http://localhost:8000/api';

export const setBackendUrl = (url: string) => {
  BASE_URL = url;
  localStorage.setItem('gcs_backend_url', url);
};

export const getBackendUrl = () => BASE_URL;

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options
  });
  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  // Telemetry
  getLatestTelemetry: (droneId = 'DRONE-01') => request<Telemetry>(`/telemetry/latest?drone_id=${droneId}`),
  getTelemetryHistory: (limit = 200) => request<Telemetry[]>(`/telemetry/history?limit=${limit}`),

  // Detections & Targets
  getDetections: () => request<any[]>('/detections'),
  getSurvivors: () => request<Survivor[]>('/survivors'),
  getHazards: () => request<Hazard[]>('/hazards'),

  // Alerts
  getAlerts: () => request<Alert[]>('/alerts'),
  acknowledgeAlert: (id: string) => request<{ status: string }>(`/alerts/${id}/acknowledge`, { method: 'POST' }),
  resolveAlert: (id: string) => request<{ status: string }>(`/alerts/${id}/resolve`, { method: 'POST' }),

  // Missions
  getMissions: () => request<Mission[]>('/missions'),
  createMission: (data: { name: string; pattern: string; altitude: number; speed: number; polygon_coords: number[][] }) =>
    request<Mission>('/missions', { method: 'POST', body: JSON.stringify(data) }),
  startMission: (missionId?: string) => request<{ status: string }>(`/missions/start`, { method: 'POST' }),
  pauseMission: () => request<{ status: string }>('/missions/pause', { method: 'POST' }),
  resumeMission: () => request<{ status: string }>('/missions/resume', { method: 'POST' }),
  abortMission: () => request<{ status: string }>('/missions/abort', { method: 'POST' }),

  // Simulator Controls
  getSimulatorStatus: () => request<any>('/simulator/status'),
  controlSimulator: (action: string, extra?: { lat?: number; lon?: number; hazard_type?: string }) =>
    request<{ status: string; data?: any }>('/simulator/control', {
      method: 'POST',
      body: JSON.stringify({ action, ...extra })
    }),

  // System Diagnostics
  getDroneStatus: () => request<DroneStatus>('/drone/status'),
  getCommunicationStatus: () => request<CommunicationStatus>('/communication/status'),
  getEdgeAIStatus: () => request<EdgeAIStatus>('/ai/status'),
  getSystemStatus: () => request<any>('/system/status'),

  // Export Reports
  getExportReportUrl: (format: 'json' | 'csv' | 'html') => `${BASE_URL}/reports/export?format=${format}`
};
