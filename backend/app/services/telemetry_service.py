import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.schemas import TelemetryModel, DroneModel, TelemetryPayload, SystemLogModel
from app.websocket.manager import manager
from app.config import settings

last_known_comms_status = "CONNECTED"

async def process_telemetry(db: Session, payload: TelemetryPayload) -> TelemetryModel:
    global last_known_comms_status

    # 1. Event ID Deduplication for Store & Forward / Offline Sync
    event_id = payload.event_id or f"{payload.drone_id}-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S%f')[:17]}"
    
    existing = db.query(TelemetryModel).filter(TelemetryModel.event_id == event_id).first()
    if existing:
        # Already ingested (duplicate packet), return existing
        return existing

    # Parse timestamp
    ts = datetime.now(timezone.utc)
    if payload.timestamp:
        try:
            ts = datetime.fromisoformat(payload.timestamp.replace("Z", "+00:00"))
        except Exception:
            pass

    # 2. Record Telemetry in SQLite
    telemetry_record = TelemetryModel(
        event_id=event_id,
        drone_id=payload.drone_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        altitude=payload.altitude,
        speed=payload.speed,
        heading=payload.heading,
        battery=payload.battery,
        voltage=payload.voltage,
        current_a=payload.current_a,
        gps_satellites=payload.gps_satellites,
        flight_mode=payload.flight_mode,
        roll=payload.roll,
        pitch=payload.pitch,
        yaw=payload.yaw,
        signal_rssi=payload.signal_rssi,
        timestamp=ts
    )
    db.add(telemetry_record)

    # 3. Update active Drone State in DB
    drone = db.query(DroneModel).filter(DroneModel.drone_id == payload.drone_id).first()
    if not drone:
        drone = DroneModel(drone_id=payload.drone_id)
        db.add(drone)

    drone.latitude = payload.latitude
    drone.longitude = payload.longitude
    drone.altitude = payload.altitude
    drone.speed = payload.speed
    drone.heading = payload.heading
    drone.battery = payload.battery
    drone.voltage = payload.voltage
    drone.current_a = payload.current_a
    drone.gps_satellites = payload.gps_satellites
    drone.flight_mode = payload.flight_mode
    drone.signal_rssi = payload.signal_rssi
    drone.status = "CONNECTED"
    drone.last_seen = datetime.now(timezone.utc)

    db.commit()
    db.refresh(telemetry_record)

    # Check connection restoration
    if last_known_comms_status != "CONNECTED":
        last_known_comms_status = "CONNECTED"
        await manager.broadcast("communication_restored", {
            "drone_id": payload.drone_id,
            "status": "CONNECTED",
            "message": "Communication link restored with drone backend."
        })

    # 4. Broadcast Real-time Event via WebSocket
    telemetry_data = {
        "event_id": event_id,
        "drone_id": payload.drone_id,
        "latitude": payload.latitude,
        "longitude": payload.longitude,
        "altitude": payload.altitude,
        "speed": payload.speed,
        "heading": payload.heading,
        "battery": payload.battery,
        "voltage": payload.voltage,
        "current_a": payload.current_a,
        "gps_satellites": payload.gps_satellites,
        "flight_mode": payload.flight_mode,
        "roll": payload.roll,
        "pitch": payload.pitch,
        "yaw": payload.yaw,
        "signal_rssi": payload.signal_rssi,
        "timestamp": ts.isoformat()
    }

    await manager.broadcast("telemetry_update", telemetry_data)

    return telemetry_record


async def check_telemetry_heartbeat(db: Session):
    """
    Called periodically by background task to check for connection timeouts.
    If no telemetry received within timeout threshold, marks drone DISCONNECTED.
    """
    global last_known_comms_status
    drones = db.query(DroneModel).all()
    now = datetime.now(timezone.utc)

    for drone in drones:
        if drone.last_seen:
            last_seen_dt = drone.last_seen
            if last_seen_dt.tzinfo is None:
                last_seen_dt = last_seen_dt.replace(tzinfo=timezone.utc)
            
            elapsed = (now - last_seen_dt).total_seconds()
            if elapsed > settings.TELEMETRY_HEARTBEAT_TIMEOUT_SECONDS and drone.status != "DISCONNECTED":
                drone.status = "DISCONNECTED"
                db.commit()

                if last_known_comms_status != "DISCONNECTED":
                    last_known_comms_status = "DISCONNECTED"
                    await manager.broadcast("communication_lost", {
                        "drone_id": drone.drone_id,
                        "status": "DISCONNECTED",
                        "last_seen": drone.last_seen.isoformat(),
                        "last_battery": drone.battery,
                        "last_latitude": drone.latitude,
                        "last_longitude": drone.longitude,
                        "last_altitude": drone.altitude,
                        "last_gps": drone.gps_satellites,
                        "message": "CONNECTION LOST - Telemetry signal timeout."
                    })
