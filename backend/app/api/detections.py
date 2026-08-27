import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.models.schemas import DetectionPayload, DetectionModel, SurvivorModel, HazardModel, AlertModel
from app.services.priority_service import calculate_survivor_priority
from app.websocket.manager import manager

router = APIRouter(tags=["Detections & Targets"])

@router.post("/detections", summary="Receive AI detection from Raspberry Pi")
async def post_detection(payload: DetectionPayload, db: Session = Depends(get_db)):
    event_id = payload.event_id or f"DET-{uuid.uuid4().hex[:8]}"
    
    # Store raw detection
    det = DetectionModel(
        event_id=event_id,
        drone_id=payload.drone_id,
        detection_type=payload.type.lower(),
        confidence=payload.confidence,
        latitude=payload.latitude,
        longitude=payload.longitude,
        source=payload.source,
        severity=payload.severity
    )
    db.add(det)
    
    # Process target categorization
    if payload.type.lower() in ["person", "survivor", "human"]:
        count = db.query(SurvivorModel).count() + 1
        surv_id = f"SURV-0{count:02d}"
        p_res = calculate_survivor_priority(
            confidence=payload.confidence,
            rgb_confirmed=(payload.source == "RGB" or payload.source == "FUSED"),
            thermal_confirmed=(payload.source == "THERMAL" or payload.source == "FUSED")
        )
        
        survivor = SurvivorModel(
            survivor_id=surv_id,
            drone_id=payload.drone_id,
            confidence=payload.confidence,
            rgb_confirmed=(payload.source in ["RGB", "FUSED"]),
            thermal_confirmed=(payload.source in ["THERMAL", "FUSED"]),
            latitude=payload.latitude,
            longitude=payload.longitude,
            priority=p_res["priority"],
            ai_score=p_res["score"],
            status="UNRESCUED",
            action_recommendation=p_res["action_recommendation"]
        )
        db.add(survivor)
        
        # Broadcast survivor event
        await manager.broadcast("survivor_detected", {
            "survivor_id": surv_id,
            "drone_id": payload.drone_id,
            "confidence": payload.confidence,
            "latitude": payload.latitude,
            "longitude": payload.longitude,
            "priority": p_res["priority"],
            "ai_score": p_res["score"],
            "status": "UNRESCUED"
        })

    elif payload.type.lower() in ["fire", "flood", "smoke", "debris", "structure", "hazard"]:
        category_map = {
            "fire": "Fire", "flood": "Flood", "smoke": "Smoke", 
            "debris": "Debris", "structure": "Damaged Structure"
        }
        cat = category_map.get(payload.type.lower(), "Hazard")
        count = db.query(HazardModel).count() + 1
        haz_id = f"HAZ-0{count:02d}"
        
        hazard = HazardModel(
            hazard_id=haz_id,
            drone_id=payload.drone_id,
            category=cat,
            confidence=payload.confidence,
            severity=payload.severity,
            latitude=payload.latitude,
            longitude=payload.longitude,
            status="ACTIVE",
            action_recommendation=f"Active {cat} identified by edge AI vision."
        )
        db.add(hazard)
        
        await manager.broadcast("hazard_detected", {
            "hazard_id": haz_id,
            "category": cat,
            "confidence": payload.confidence,
            "latitude": payload.latitude,
            "longitude": payload.longitude,
            "severity": payload.severity
        })

    db.commit()
    return {"status": "success", "event_id": event_id}

@router.get("/detections", summary="Get all raw AI detections")
def get_detections(db: Session = Depends(get_db)):
    return db.query(DetectionModel).order_by(DetectionModel.id.desc()).all()

@router.get("/survivors", summary="Get survivor priority list")
def get_survivors(db: Session = Depends(get_db)):
    return db.query(SurvivorModel).order_by(SurvivorModel.ai_score.desc()).all()

@router.get("/hazards", summary="Get hazard list")
def get_hazards(db: Session = Depends(get_db)):
    return db.query(HazardModel).order_by(HazardModel.id.desc()).all()
