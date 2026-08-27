from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.schemas import DroneModel, TelemetryModel, SurvivorModel, HazardModel, AlertModel
from app.simulator.drone_simulator import drone_simulator
from app.config import settings

router = APIRouter(tags=["System & Diagnostics"])

@router.get("/drone/status", summary="Get primary drone state")
def get_drone_status(db: Session = Depends(get_db)):
    drone = db.query(DroneModel).filter(DroneModel.drone_id == "DRONE-01").first()
    if not drone:
        return {
            "drone_id": "DRONE-01",
            "name": "Disaster Response Hexacopter",
            "status": "OFFLINE",
            "battery": 0,
            "flight_mode": "AUTO",
            "gps_satellites": 0
        }
    return drone

@router.get("/communication/status", summary="Get detailed comms link diagnostics")
def get_communication_status(db: Session = Depends(get_db)):
    drone = db.query(DroneModel).filter(DroneModel.drone_id == "DRONE-01").first()
    last_telemetry = db.query(TelemetryModel).order_by(TelemetryModel.id.desc()).first()
    
    is_connected = drone and drone.status == "CONNECTED"
    last_seen_iso = drone.last_seen.isoformat() if drone and drone.last_seen else None
    
    return {
        "drone_link": "CONNECTED" if is_connected else "DISCONNECTED",
        "telemetry": "GOOD" if is_connected else "TIMEOUT",
        "ai_data": "GOOD" if is_connected else "DISCONNECTED",
        "video": "SIMULATED",
        "last_packet_sec_ago": round((datetime.now(timezone.utc) - drone.last_seen.replace(tzinfo=timezone.utc)).total_seconds(), 1) if (drone and drone.last_seen) else 999.0,
        "latency_ms": 42.0 if is_connected else 0.0,
        "packet_loss": 0.5 if is_connected else 100.0,
        "signal_rssi": drone.signal_rssi if drone else -99,
        "signal_quality": "GOOD" if is_connected else "NONE",
        "connection_state": drone.status if drone else "OFFLINE",
        "last_known": {
            "latitude": drone.latitude if drone else settings.DEFAULT_LAT,
            "longitude": drone.longitude if drone else settings.DEFAULT_LON,
            "battery": drone.battery if drone else 0,
            "altitude": drone.altitude if drone else 0.0,
            "gps": drone.gps_satellites if drone else 0,
            "timestamp": last_seen_iso
        }
    }

@router.get("/ai/status", summary="Get Raspberry Pi onboard Edge AI metrics")
def get_ai_status(db: Session = Depends(get_db)):
    survivors_count = db.query(SurvivorModel).count()
    hazards_count = db.query(HazardModel).count()
    
    return {
        "ai_status": "RUNNING",
        "inference": "ONBOARD RASPBERRY PI",
        "model": drone_simulator.ai_model,
        "fps": drone_simulator.ai_fps,
        "latency_ms": drone_simulator.ai_latency_ms,
        "cpu_percent": drone_simulator.ai_cpu_percent,
        "ram_gb": drone_simulator.ai_ram_gb,
        "temperature_c": drone_simulator.ai_temp_c,
        "rgb_camera": "ONLINE",
        "thermal_camera": "ONLINE",
        "detection_count": survivors_count + hazards_count,
        "onboard_verification": True
    }

@router.get("/system/status", summary="Get overall GCS system status")
def get_system_status(db: Session = Depends(get_db)):
    critical_alerts = db.query(AlertModel).filter(AlertModel.severity == "CRITICAL", AlertModel.resolved == False).count()
    return {
        "system": "ONLINE",
        "backend": "FastAPI Uvicorn",
        "database": "SQLite",
        "active_drone": "DRONE-01",
        "critical_alerts_count": critical_alerts,
        "version": settings.VERSION,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
