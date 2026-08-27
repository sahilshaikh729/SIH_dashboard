import asyncio
import math
import random
import uuid
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from app.database.session import SessionLocal
from app.models.schemas import (
    TelemetryPayload, DetectionModel, SurvivorModel, 
    HazardModel, AlertModel, MissionModel, SystemLogModel
)
from app.services.telemetry_service import process_telemetry
from app.services.priority_service import calculate_survivor_priority
from app.websocket.manager import manager

logger = logging.getLogger("drone_simulator")

class DroneSimulator:
    def __init__(self):
        self.running = False
        self.paused = False
        self.drone_id = "DRONE-01"
        
        # Flight state
        self.latitude = 18.52345
        self.longitude = 73.85621
        self.altitude = 32.5
        self.speed = 8.2
        self.heading = 127.0
        self.battery = 88.0
        self.voltage = 24.6
        self.current_a = 6.4
        self.gps_satellites = 16
        self.flight_mode = "AUTO"
        self.roll = 1.2
        self.pitch = -2.1
        self.yaw = 127.0
        self.signal_rssi = -62
        
        # Simulation options & fault injections
        self.comm_loss_simulated = False
        self.gps_loss_simulated = False
        
        # Edge AI metrics
        self.ai_status = "RUNNING"
        self.ai_model = "YOLOv8-Disaster-Edge"
        self.ai_fps = 18.6
        self.ai_latency_ms = 53
        self.ai_cpu_percent = 61.0
        self.ai_ram_gb = 4.2
        self.ai_temp_c = 58.0
        self.total_detections_count = 47
        
        # Internal step variables for smooth circular/grid trajectory
        self.angle = 0.0
        self.center_lat = 18.52345
        self.center_lon = 73.85621
        self.radius = 0.003 # approx 300m

    def get_ai_status(self) -> Dict[str, Any]:
        return {
            "ai_status": self.ai_status,
            "model": self.ai_model,
            "fps": self.ai_fps,
            "latency_ms": self.ai_latency_ms,
            "cpu": self.ai_cpu_percent,
            "ram_gb": self.ai_ram_gb,
            "temp_c": self.ai_temp_c
        }

    async def start(self):
        if self.running:
            self.paused = False
            return
        self.running = True
        self.paused = False
        asyncio.create_task(self._simulation_loop())
        logger.info("Simulator loop started.")

    def pause(self):
        self.paused = True
        logger.info("Simulator paused.")

    def resume(self):
        self.paused = False
        logger.info("Simulator resumed.")

    def stop(self):
        self.running = False
        logger.info("Simulator stopped.")

    def set_comm_loss(self, state: bool):
        self.comm_loss_simulated = state

    def set_gps_loss(self, state: bool):
        self.gps_loss_simulated = state
        self.gps_satellites = 0 if state else 16

    def trigger_low_battery(self):
        self.battery = 14.0

    async def inject_survivor(self, lat: Optional[float] = None, lon: Optional[float] = None) -> Dict[str, Any]:
        target_lat = lat or (self.latitude + random.uniform(-0.001, 0.001))
        target_lon = lon or (self.longitude + random.uniform(-0.001, 0.001))
        
        db = SessionLocal()
        try:
            survivor_count = db.query(SurvivorModel).count() + 1
            surv_id = f"SURV-0{survivor_count:02d}"
            conf = round(random.uniform(0.89, 0.98), 2)
            
            p_res = calculate_survivor_priority(
                confidence=conf,
                rgb_confirmed=True,
                thermal_confirmed=True,
                hazard_nearby=True
            )
            
            survivor = SurvivorModel(
                survivor_id=surv_id,
                drone_id=self.drone_id,
                confidence=conf,
                rgb_confirmed=True,
                thermal_confirmed=True,
                latitude=target_lat,
                longitude=target_lon,
                priority=p_res["priority"],
                ai_score=p_res["score"],
                status="UNRESCUED",
                action_recommendation=p_res["action_recommendation"]
            )
            db.add(survivor)
            
            # Create Alert
            alert_id = f"ALT-{uuid.uuid4().hex[:6].upper()}"
            alert = AlertModel(
                alert_id=alert_id,
                drone_id=self.drone_id,
                severity="CRITICAL",
                title=f"NEW SURVIVOR DETECTED ({surv_id})",
                description=f"Confidence {int(conf*100)}% RGB+Thermal match at {target_lat:.5f}, {target_lon:.5f}.",
                latitude=target_lat,
                longitude=target_lon
            )
            db.add(alert)

            # Create Detection record
            db.add(DetectionModel(
                event_id=f"DET-{uuid.uuid4().hex[:8]}",
                drone_id=self.drone_id,
                detection_type="person",
                confidence=conf,
                latitude=target_lat,
                longitude=target_lon,
                source="FUSED",
                severity="CRITICAL"
            ))

            db.commit()
            
            self.total_detections_count += 1
            
            surv_payload = {
                "survivor_id": surv_id,
                "drone_id": self.drone_id,
                "confidence": conf,
                "rgb_confirmed": True,
                "thermal_confirmed": True,
                "latitude": target_lat,
                "longitude": target_lon,
                "priority": p_res["priority"],
                "ai_score": p_res["score"],
                "status": "UNRESCUED",
                "action_recommendation": p_res["action_recommendation"]
            }
            
            alert_payload = {
                "alert_id": alert_id,
                "drone_id": self.drone_id,
                "severity": "CRITICAL",
                "title": alert.title,
                "description": alert.description,
                "latitude": target_lat,
                "longitude": target_lon,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            
            await manager.broadcast("survivor_detected", surv_payload)
            await manager.broadcast("alert_created", alert_payload)
            
            return surv_payload
        finally:
            db.close()

    async def inject_hazard(self, category: str = "Fire", lat: Optional[float] = None, lon: Optional[float] = None) -> Dict[str, Any]:
        target_lat = lat or (self.latitude + random.uniform(-0.001, 0.001))
        target_lon = lon or (self.longitude + random.uniform(-0.001, 0.001))
        
        db = SessionLocal()
        try:
            count = db.query(HazardModel).count() + 1
            haz_id = f"HAZ-0{count:02d}"
            conf = round(random.uniform(0.85, 0.95), 2)
            
            hazard = HazardModel(
                hazard_id=haz_id,
                drone_id=self.drone_id,
                category=category,
                confidence=conf,
                severity="HIGH" if category in ["Fire", "Flood", "Chemical Hazard"] else "MEDIUM",
                latitude=target_lat,
                longitude=target_lon,
                status="ACTIVE",
                action_recommendation=f"Active {category} hazard flagged onboard by YOLOv8. Establish cordon."
            )
            db.add(hazard)
            
            alert_id = f"ALT-{uuid.uuid4().hex[:6].upper()}"
            alert = AlertModel(
                alert_id=alert_id,
                drone_id=self.drone_id,
                severity="HIGH",
                title=f"HAZARD DETECTED ({category.upper()})",
                description=f"{category} detected at {target_lat:.5f}, {target_lon:.5f} ({int(conf*100)}% conf).",
                latitude=target_lat,
                longitude=target_lon
            )
            db.add(alert)
            db.commit()
            
            haz_payload = {
                "hazard_id": haz_id,
                "drone_id": self.drone_id,
                "category": category,
                "confidence": conf,
                "severity": hazard.severity,
                "latitude": target_lat,
                "longitude": target_lon,
                "status": "ACTIVE",
                "action_recommendation": hazard.action_recommendation
            }
            
            await manager.broadcast("hazard_detected", haz_payload)
            await manager.broadcast("alert_created", {
                "alert_id": alert_id,
                "drone_id": self.drone_id,
                "severity": "HIGH",
                "title": alert.title,
                "description": alert.description,
                "latitude": target_lat,
                "longitude": target_lon,
                "timestamp": datetime.now(timezone.utc).isoformat()
            })
            return haz_payload
        finally:
            db.close()

    async def _simulation_loop(self):
        while self.running:
            await asyncio.sleep(1.0) # 1Hz Telemetry Rate
            
            if self.paused:
                continue

            # If simulated connection loss is active, stop sending telemetry to trigger timeout
            if self.comm_loss_simulated:
                continue

            # Update simulated position along smooth lawnmower/circular flight path
            self.angle += 0.05
            self.latitude = self.center_lat + self.radius * math.sin(self.angle)
            self.longitude = self.center_lon + self.radius * math.cos(self.angle) * 1.5
            self.heading = (math.degrees(self.angle) + 90) % 360
            
            # Dynamics oscillation
            self.pitch = round(math.sin(self.angle * 2) * 3.5, 1)
            self.roll = round(math.cos(self.angle * 2) * 2.8, 1)
            self.yaw = round(self.heading, 1)

            # Battery slow drain
            if self.battery > 5.0:
                self.battery = round(self.battery - 0.05, 2)
            else:
                self.battery = 5.0

            # Edge AI stats jitter
            self.ai_fps = round(18.6 + random.uniform(-0.8, 0.8), 1)
            self.ai_latency_ms = int(53 + random.uniform(-4, 6))
            self.ai_cpu_percent = round(61.0 + random.uniform(-5.0, 7.0), 1)
            self.ai_temp_c = round(58.0 + random.uniform(-1.0, 1.5), 1)

            # Process through backend pipeline
            payload = TelemetryPayload(
                drone_id=self.drone_id,
                latitude=round(self.latitude, 6),
                longitude=round(self.longitude, 6),
                altitude=round(self.altitude + random.uniform(-0.2, 0.2), 1),
                speed=round(self.speed + random.uniform(-0.3, 0.3), 1),
                heading=round(self.heading, 1),
                battery=int(self.battery),
                voltage=self.voltage,
                current_a=self.current_a,
                gps_satellites=0 if self.gps_loss_simulated else 16,
                flight_mode=self.flight_mode,
                roll=self.roll,
                pitch=self.pitch,
                yaw=self.yaw,
                signal_rssi=self.signal_rssi,
                timestamp=datetime.now(timezone.utc).isoformat()
            )

            db = SessionLocal()
            try:
                await process_telemetry(db, payload)
            except Exception as e:
                logger.error(f"Simulator telemetry processing error: {e}")
            finally:
                db.close()

# Singleton simulator instance
drone_simulator = DroneSimulator()
