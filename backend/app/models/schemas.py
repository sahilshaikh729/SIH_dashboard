from datetime import datetime, timezone
from typing import Optional, List, Any, Dict
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, JSON
from pydantic import BaseModel, Field
from app.database.session import Base

# ==============================================================================
# SQLALCHEMY ORM MODELS
# ==============================================================================

class DroneModel(Base):
    __tablename__ = "drones"

    id = Column(Integer, primary_key=True, index=True)
    drone_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, default="Disaster Response Hexacopter")
    status = Column(String, default="OFFLINE") # CONNECTED, DEGRADED, DISCONNECTED, OFFLINE
    flight_mode = Column(String, default="AUTO") # STABILIZE, GUIDED, AUTO, RTL, LAND
    battery = Column(Integer, default=100)
    voltage = Column(Float, default=24.0)
    current_a = Column(Float, default=5.0)
    latitude = Column(Float, default=18.52345)
    longitude = Column(Float, default=73.85621)
    altitude = Column(Float, default=0.0)
    speed = Column(Float, default=0.0)
    heading = Column(Float, default=0.0)
    gps_satellites = Column(Integer, default=0)
    signal_rssi = Column(Integer, default=-65)
    last_seen = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class TelemetryModel(Base):
    __tablename__ = "telemetry"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, unique=True, index=True)
    drone_id = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    altitude = Column(Float, default=0.0)
    speed = Column(Float, default=0.0)
    heading = Column(Float, default=0.0)
    battery = Column(Integer, default=100)
    voltage = Column(Float, default=24.0)
    current_a = Column(Float, default=5.0)
    gps_satellites = Column(Integer, default=0)
    flight_mode = Column(String, default="AUTO")
    roll = Column(Float, default=0.0)
    pitch = Column(Float, default=0.0)
    yaw = Column(Float, default=0.0)
    signal_rssi = Column(Integer, default=-65)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

class DetectionModel(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, unique=True, index=True)
    drone_id = Column(String, index=True, nullable=False)
    detection_type = Column(String, nullable=False) # person, fire, smoke, debris, structure
    confidence = Column(Float, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    source = Column(String, default="RGB") # RGB, THERMAL, FUSED
    severity = Column(String, default="HIGH") # CRITICAL, HIGH, MEDIUM, LOW
    status = Column(String, default="NEW")
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    sync_status = Column(String, default="SYNCED")

class SurvivorModel(Base):
    __tablename__ = "survivors"

    id = Column(Integer, primary_key=True, index=True)
    survivor_id = Column(String, unique=True, index=True, nullable=False)
    drone_id = Column(String, index=True, nullable=False)
    confidence = Column(Float, nullable=False)
    rgb_confirmed = Column(Boolean, default=True)
    thermal_confirmed = Column(Boolean, default=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    detection_time = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    priority = Column(String, default="CRITICAL") # CRITICAL, HIGH, MEDIUM, LOW
    ai_score = Column(Float, default=90.0) # Decision support priority score
    status = Column(String, default="UNRESCUED") # UNRESCUED, RESCUE_IN_PROGRESS, RESCUED
    action_recommendation = Column(Text, default="Deploy immediate rescue team")

class HazardModel(Base):
    __tablename__ = "hazards"

    id = Column(Integer, primary_key=True, index=True)
    hazard_id = Column(String, unique=True, index=True, nullable=False)
    drone_id = Column(String, index=True, nullable=False)
    category = Column(String, nullable=False) # Flood, Fire, Smoke, Debris, Damaged Structure, Landslide, Electrical, Chemical, Unknown
    confidence = Column(Float, nullable=False)
    severity = Column(String, default="HIGH") # CRITICAL, HIGH, MEDIUM, LOW
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    status = Column(String, default="ACTIVE")
    action_recommendation = Column(Text, default="Issue localized evacuation warning")

class AlertModel(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(String, unique=True, index=True, nullable=False)
    drone_id = Column(String, index=True, nullable=False)
    severity = Column(String, nullable=False) # CRITICAL, HIGH, MEDIUM, LOW, INFO
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    acknowledged = Column(Boolean, default=False)
    resolved = Column(Boolean, default=False)

class MissionModel(Base):
    __tablename__ = "missions"

    id = Column(Integer, primary_key=True, index=True)
    mission_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, default="Grid Search & Rescue Alpha")
    status = Column(String, default="PLANNED") # PLANNED, ACTIVE, PAUSED, COMPLETED, ABORTED
    pattern = Column(String, default="Grid / Lawn Mower")
    altitude = Column(Float, default=30.0)
    speed = Column(Float, default=8.0)
    area_sq_km = Column(Float, default=1.25)
    coverage_pct = Column(Float, default=0.0)
    distance_km = Column(Float, default=4.82)
    waypoint_count = Column(Integer, default=0)
    waypoints_data = Column(JSON, default=list) # GeoJSON or waypoint array
    polygon_data = Column(JSON, default=list)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

class CommunicationLogModel(Base):
    __tablename__ = "communication_logs"

    id = Column(Integer, primary_key=True, index=True)
    drone_id = Column(String, index=True, nullable=False)
    latency_ms = Column(Float, default=42.0)
    packet_loss = Column(Float, default=0.5)
    rssi = Column(Integer, default=-65)
    status = Column(String, default="CONNECTED") # CONNECTED, DEGRADED, DISCONNECTED
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

class SystemLogModel(Base):
    __tablename__ = "system_logs"

    id = Column(Integer, primary_key=True, index=True)
    level = Column(String, default="INFO")
    module = Column(String, default="SYSTEM")
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

# ==============================================================================
# PYDANTIC SCHEMAS (Validation & API)
# ==============================================================================

class TelemetryPayload(BaseModel):
    drone_id: str = "DRONE-01"
    latitude: float
    longitude: float
    altitude: float = 30.0
    speed: float = 8.0
    heading: float = 0.0
    battery: int = 100
    voltage: float = 24.0
    current_a: float = 5.0
    gps_satellites: int = 15
    flight_mode: str = "AUTO"
    roll: float = 0.0
    pitch: float = 0.0
    yaw: float = 0.0
    signal_rssi: int = -65
    event_id: Optional[str] = None
    timestamp: Optional[str] = None

class DetectionPayload(BaseModel):
    drone_id: str = "DRONE-01"
    type: str = "person" # person, fire, smoke, debris, structure
    confidence: float
    latitude: float
    longitude: float
    source: str = "RGB"
    severity: str = "HIGH"
    event_id: Optional[str] = None
    timestamp: Optional[str] = None

class AlertCreate(BaseModel):
    drone_id: str = "DRONE-01"
    severity: str = "CRITICAL"
    title: str
    description: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class MissionCreate(BaseModel):
    name: str = "Grid Search & Rescue"
    pattern: str = "Grid / Lawn Mower"
    altitude: float = 30.0
    speed: float = 8.0
    polygon_coords: List[List[float]] = [] # [[lat, lon], ...]

class SimulatorControlReq(BaseModel):
    action: str # start, pause, inject_survivor, inject_hazard, low_battery, gps_loss, comm_loss, restore_comm, end_mission
    lat: Optional[float] = None
    lon: Optional[float] = None
    hazard_type: Optional[str] = None
