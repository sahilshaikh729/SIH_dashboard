import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.schemas import MissionModel, MissionCreate, DroneModel
from app.websocket.manager import manager

router = APIRouter(prefix="/missions", tags=["Mission Planner & Execution"])

@router.get("", summary="Get all missions")
def get_missions(db: Session = Depends(get_db)):
    return db.query(MissionModel).order_by(MissionModel.id.desc()).all()

@router.post("", summary="Create a new mission plan")
def create_mission(payload: MissionCreate, db: Session = Depends(get_db)):
    mission_id = f"MSN-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"
    
    # Simple grid waypoint generator from bounding polygon
    waypoints = []
    if payload.polygon_coords and len(payload.polygon_coords) >= 3:
        lats = [pt[0] for pt in payload.polygon_coords]
        lons = [pt[1] for pt in payload.polygon_coords]
        min_lat, max_lat = min(lats), max(lats)
        min_lon, max_lon = min(lons), max(lons)
        
        step = 0.0008 # approx 80m grid spacing
        seq = 1
        curr_lat = min_lat
        direction = 1
        
        while curr_lat <= max_lat:
            if direction == 1:
                waypoints.append({"seq": seq, "lat": round(curr_lat, 6), "lon": round(min_lon, 6), "alt": payload.altitude})
                seq += 1
                waypoints.append({"seq": seq, "lat": round(curr_lat, 6), "lon": round(max_lon, 6), "alt": payload.altitude})
                seq += 1
            else:
                waypoints.append({"seq": seq, "lat": round(curr_lat, 6), "lon": round(max_lon, 6), "alt": payload.altitude})
                seq += 1
                waypoints.append({"seq": seq, "lat": round(curr_lat, 6), "lon": round(min_lon, 6), "alt": payload.altitude})
                seq += 1
            curr_lat += step
            direction *= -1

    mission = MissionModel(
        mission_id=mission_id,
        name=payload.name,
        pattern=payload.pattern,
        altitude=payload.altitude,
        speed=payload.speed,
        status="PLANNED",
        waypoint_count=len(waypoints),
        waypoints_data=waypoints,
        polygon_data=payload.polygon_coords,
        area_sq_km=round(len(waypoints) * 0.05, 2) if waypoints else 1.0,
        coverage_pct=0.0
    )
    db.add(mission)
    db.commit()
    db.refresh(mission)
    return mission

@router.post("/start", summary="Start active mission")
async def start_mission(mission_id: Optional[str] = None, db: Session = Depends(get_db)):
    mission = None
    if mission_id:
        mission = db.query(MissionModel).filter(MissionModel.mission_id == mission_id).first()
    else:
        mission = db.query(MissionModel).order_by(MissionModel.id.desc()).first()
        
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found.")
        
    mission.status = "ACTIVE"
    mission.started_at = datetime.now(timezone.utc)
    
    # Update drone flight mode
    drone = db.query(DroneModel).filter(DroneModel.drone_id == "DRONE-01").first()
    if drone:
        drone.flight_mode = "AUTO"
        
    db.commit()
    
    await manager.broadcast("mission_started", {
        "mission_id": mission.mission_id,
        "name": mission.name,
        "status": "ACTIVE"
    })
    return {"status": "started", "mission_id": mission.mission_id}

@router.post("/pause", summary="Pause active mission")
async def pause_mission(db: Session = Depends(get_db)):
    mission = db.query(MissionModel).filter(MissionModel.status == "ACTIVE").first()
    if mission:
        mission.status = "PAUSED"
        db.commit()
        await manager.broadcast("mission_paused", {"mission_id": mission.mission_id})
    return {"status": "paused"}

@router.post("/resume", summary="Resume mission")
async def resume_mission(db: Session = Depends(get_db)):
    mission = db.query(MissionModel).filter(MissionModel.status == "PAUSED").first()
    if mission:
        mission.status = "ACTIVE"
        db.commit()
        await manager.broadcast("mission_started", {"mission_id": mission.mission_id})
    return {"status": "resumed"}

@router.post("/abort", summary="Abort mission")
async def abort_mission(db: Session = Depends(get_db)):
    mission = db.query(MissionModel).filter(MissionModel.status.in_(["ACTIVE", "PAUSED"])).first()
    if mission:
        mission.status = "ABORTED"
        db.commit()
    
    drone = db.query(DroneModel).filter(DroneModel.drone_id == "DRONE-01").first()
    if drone:
        drone.flight_mode = "RTL"
        db.commit()
        
    await manager.broadcast("drone_status_changed", {"flight_mode": "RTL", "status": "ABORTED"})
    return {"status": "aborted", "mode": "RTL"}
