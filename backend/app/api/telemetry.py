from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.models.schemas import TelemetryPayload, TelemetryModel
from app.services.telemetry_service import process_telemetry

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])

@router.post("", summary="Receive telemetry from Raspberry Pi or Simulator")
async def post_telemetry(payload: TelemetryPayload, db: Session = Depends(get_db)):
    """
    HTTP POST endpoint for Raspberry Pi / Drone Client to publish telemetry.
    Validates data, stores in SQLite, and broadcasts real-time WebSocket update.
    """
    try:
        record = await process_telemetry(db, payload)
        return {
            "status": "success",
            "event_id": record.event_id,
            "drone_id": record.drone_id,
            "received_at": record.timestamp.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid telemetry payload: {str(e)}")

@router.get("/latest", summary="Get latest telemetry reading")
def get_latest_telemetry(drone_id: str = "DRONE-01", db: Session = Depends(get_db)):
    record = db.query(TelemetryModel).filter(TelemetryModel.drone_id == drone_id).order_by(TelemetryModel.id.desc()).first()
    if not record:
        raise HTTPException(status_code=444, detail="No telemetry recorded yet.")
    return record

@router.get("/history", summary="Get historical telemetry records for graphs & replay")
def get_telemetry_history(
    drone_id: str = "DRONE-01", 
    limit: int = Query(200, le=1000), 
    db: Session = Depends(get_db)
):
    records = db.query(TelemetryModel).filter(TelemetryModel.drone_id == drone_id).order_by(TelemetryModel.id.desc()).limit(limit).all()
    # Reverse to chronological order for charts
    return list(reversed(records))
