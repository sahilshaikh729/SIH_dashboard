export interface Telemetry {
  event_id?: string;
  drone_id: string;
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  heading: number;
  battery: number;
  voltage: number;
  current_a: number;
  gps_satellites: number;
  flight_mode: string;
  roll: number;
  pitch: number;
  yaw: number;
  signal_rssi: number;
  timestamp: string;
}

export interface DroneStatus {
  id?: number;
  drone_id: string;
  name: string;
  status: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED' | 'OFFLINE';
  flight_mode: string;
  battery: number;
  voltage: number;
  current_a: number;
  latitude: number;
  longitude: number;
  altitude: number;
  speed: number;
  heading: number;
  gps_satellites: number;
  signal_rssi: number;
  last_seen?: string;
}

export interface Survivor {
  id?: number;
  survivor_id: string;
  drone_id: string;
  confidence: number;
  rgb_confirmed: boolean;
  thermal_confirmed: boolean;
  latitude: number;
  longitude: number;
  detection_time?: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  ai_score: number;
  status: 'UNRESCUED' | 'RESCUE_IN_PROGRESS' | 'RESCUED';
  action_recommendation: string;
}

export interface Hazard {
  id?: number;
  hazard_id: string;
  drone_id: string;
  category: 'Flood' | 'Fire' | 'Smoke' | 'Debris' | 'Damaged Structure' | 'Landslide' | 'Electrical Hazard' | 'Chemical Hazard' | 'Unknown';
  confidence: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  latitude: number;
  longitude: number;
  timestamp?: string;
  status: string;
  action_recommendation: string;
}

export interface Alert {
  id?: number;
  alert_id: string;
  drone_id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  description: string;
  latitude?: number;
  longitude?: number;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
}

export interface Waypoint {
  seq: number;
  lat: number;
  lon: number;
  alt: number;
}

export interface Mission {
  id?: number;
  mission_id: string;
  name: string;
  status: 'PLANNED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ABORTED';
  pattern: string;
  altitude: number;
  speed: number;
  area_sq_km: number;
  coverage_pct: number;
  distance_km: number;
  waypoint_count: number;
  waypoints_data?: Waypoint[];
  polygon_data?: number[][];
  created_at?: string;
  started_at?: string;
  completed_at?: string;
}

export interface CommunicationStatus {
  drone_link: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED';
  telemetry: string;
  ai_data: string;
  video: string;
  last_packet_sec_ago: number;
  latency_ms: number;
  packet_loss: number;
  signal_rssi: number;
  signal_quality: string;
  connection_state: string;
  last_known: {
    latitude: number;
    longitude: number;
    battery: number;
    altitude: number;
    gps: number;
    timestamp?: string;
  };
}

export interface EdgeAIStatus {
  ai_status: string;
  inference: string;
  model: string;
  fps: number;
  latency_ms: number;
  cpu_percent: number;
  ram_gb: number;
  temperature_c: number;
  rgb_camera: string;
  thermal_camera: string;
  detection_count: number;
  onboard_verification: boolean;
}

export type NavPage = 
  | 'dashboard'
  | 'live_map'
  | 'mission_planner'
  | 'live_video'
  | 'ai_detections'
  | 'survivors'
  | 'hazards'
  | 'alerts'
  | 'telemetry'
  | 'communications'
  | 'edge_ai'
  | 'mission_history'
  | 'mission_replay'
  | 'reports'
  | 'settings';
