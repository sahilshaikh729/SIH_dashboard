from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.schemas import AlertModel, AlertCreate
from app.websocket.manager import manager

router = APIRouter(prefix="/alerts", tags=["Alert Center"])

@router.get("", summary="Get all alerts")
def get_alerts(db: Session = Depends(get_db)):
    return db.query(AlertModel).order_by(AlertModel.id.desc()).all()

@router.post("/{alert_id}/acknowledge", summary="Acknowledge an alert")
async def acknowledge_alert(alert_id: str, db: Session = Depends(get_db)):
    alert = db.query(AlertModel).filter(AlertModel.alert_id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    alert.acknowledged = True
    db.commit()
    return {"status": "acknowledged", "alert_id": alert_id}

@router.post("/{alert_id}/resolve", summary="Resolve an alert")
async def resolve_alert(alert_id: str, db: Session = Depends(get_db)):
    alert = db.query(AlertModel).filter(AlertModel.alert_id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    alert.resolved = True
    alert.acknowledged = True
    db.commit()
    return {"status": "resolved", "alert_id": alert_id}
