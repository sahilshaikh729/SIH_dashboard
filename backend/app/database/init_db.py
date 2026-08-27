import uuid
from datetime import datetime, timezone
from app.database.session import engine, Base, SessionLocal
from app.models.schemas import (
    DroneModel, MissionModel, SurvivorModel, HazardModel, 
    AlertModel, DetectionModel, SystemLogModel, CommunicationLogModel
)

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Drone if empty
        drone = db.query(DroneModel).filter(DroneModel.drone_id == "DRONE-01").first()
        if not drone:
            drone = DroneModel(
                drone_id="DRONE-01",
                name="Disaster Response Hexacopter - Alpha",
                status="CONNECTED",
                flight_mode="AUTO",
                battery=88,
                voltage=24.6,
                current_a=6.2,
                latitude=18.52345,
                longitude=73.85621,
                altitude=32.5,
                speed=8.2,
                heading=127.0,
                gps_satellites=16,
                signal_rssi=-62,
                last_seen=datetime.now(timezone.utc)
            )
            db.add(drone)

        # 2. Seed Default Active Mission if empty
        mission = db.query(MissionModel).filter(MissionModel.mission_id == "MSN-2026-001").first()
        if not mission:
            mission = MissionModel(
                mission_id="MSN-2026-001",
                name="Sector 4 Urban Flood Rescue",
                status="ACTIVE",
                pattern="Grid / Lawn Mower",
                altitude=35.0,
                speed=8.5,
                area_sq_km=1.42,
                coverage_pct=64.8,
                distance_km=5.12,
                waypoint_count=28,
                polygon_data=[
                    [18.5260, 73.8530],
                    [18.5260, 73.8590],
                    [18.5200, 73.8590],
                    [18.5200, 73.8530]
                ],
                waypoints_data=[
                    {"lat": 18.5255, "lon": 73.8535, "alt": 35, "seq": 1},
                    {"lat": 18.5255, "lon": 73.8585, "alt": 35, "seq": 2},
                    {"lat": 18.5245, "lon": 73.8585, "alt": 35, "seq": 3},
                    {"lat": 18.5245, "lon": 73.8535, "alt": 35, "seq": 4},
                    {"lat": 18.5235, "lon": 73.8535, "alt": 35, "seq": 5},
                    {"lat": 18.5235, "lon": 73.8585, "alt": 35, "seq": 6},
                    {"lat": 18.5225, "lon": 73.8585, "alt": 35, "seq": 7},
                    {"lat": 18.5225, "lon": 73.8535, "alt": 35, "seq": 8},
                ],
                started_at=datetime.now(timezone.utc)
            )
            db.add(mission)

        # 3. Seed Initial Survivors if empty
        if db.query(SurvivorModel).count() == 0:
            survivors = [
                SurvivorModel(
                    survivor_id="SURV-014",
                    drone_id="DRONE-01",
                    confidence=0.94,
                    rgb_confirmed=True,
                    thermal_confirmed=True,
                    latitude=18.52412,
                    longitude=73.85680,
                    priority="CRITICAL",
                    ai_score=94.5,
                    status="UNRESCUED",
                    action_recommendation="Deploy immediate amphibious rescue unit; thermal hotspot confirmed on rooftop."
                ),
                SurvivorModel(
                    survivor_id="SURV-015",
                    drone_id="DRONE-01",
                    confidence=0.88,
                    rgb_confirmed=True,
                    thermal_confirmed=False,
                    latitude=18.52190,
                    longitude=73.85430,
                    priority="HIGH",
                    ai_score=82.0,
                    status="UNRESCUED",
                    action_recommendation="Dispatch drone searchlight & medical aid payload drop."
                ),
                SurvivorModel(
                    survivor_id="SURV-012",
                    drone_id="DRONE-01",
                    confidence=0.96,
                    rgb_confirmed=True,
                    thermal_confirmed=True,
                    latitude=18.52550,
                    longitude=73.85810,
                    priority="MEDIUM",
                    ai_score=68.0,
                    status="RESCUED",
                    action_recommendation="Survivor evacuated by ground unit."
                ),
            ]
            db.add_all(survivors)

        # 4. Seed Initial Hazards if empty
        if db.query(HazardModel).count() == 0:
            hazards = [
                HazardModel(
                    hazard_id="HAZ-089",
                    drone_id="DRONE-01",
                    category="Flood",
                    confidence=0.92,
                    severity="CRITICAL",
                    latitude=18.52380,
                    longitude=73.85590,
                    status="ACTIVE",
                    action_recommendation="Fast flowing water detected across main access bridge; block ground vehicle route."
                ),
                HazardModel(
                    hazard_id="HAZ-090",
                    drone_id="DRONE-01",
                    category="Damaged Structure",
                    confidence=0.89,
                    severity="HIGH",
                    latitude=18.52280,
                    longitude=73.85740,
                    status="ACTIVE",
                    action_recommendation="Partial building collapse risk; set 50m safety perimeter."
                ),
                HazardModel(
                    hazard_id="HAZ-091",
                    drone_id="DRONE-01",
                    category="Electrical Hazard",
                    confidence=0.85,
                    severity="HIGH",
                    latitude=18.52490,
                    longitude=73.85380,
                    status="ACTIVE",
                    action_recommendation="Downed high-voltage power cables in water. Power grid isolation required."
                )
            ]
            db.add_all(hazards)

        # 5. Seed Initial Alerts if empty
        if db.query(AlertModel).count() == 0:
            alerts = [
                AlertModel(
                    alert_id=f"ALT-{uuid.uuid4().hex[:6].upper()}",
                    drone_id="DRONE-01",
                    severity="CRITICAL",
                    title="SURVIVOR DETECTED (SURV-014)",
                    description="94% confidence RGB + Thermal match at rooftop location 18.52412, 73.85680.",
                    latitude=18.52412,
                    longitude=73.85680,
                    acknowledged=False,
                    resolved=False
                ),
                AlertModel(
                    alert_id=f"ALT-{uuid.uuid4().hex[:6].upper()}",
                    drone_id="DRONE-01",
                    severity="HIGH",
                    title="HAZARD DETECTED (HAZ-089)",
                    description="Critical flood level over key roadway bridge.",
                    latitude=18.52380,
                    longitude=73.85590,
                    acknowledged=True,
                    resolved=False
                )
            ]
            db.add_all(alerts)

        # 6. Seed System Log
        db.add(SystemLogModel(
            level="INFO",
            module="INIT",
            message="Ground Control Station database initialized with disaster response schema."
        ))

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error initializing DB: {e}")
    finally:
        db.close()
