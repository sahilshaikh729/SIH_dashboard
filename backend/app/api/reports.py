import csv
import io
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query, Response
from fastapi.responses import HTMLResponse, StreamingResponse
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.schemas import MissionModel, SurvivorModel, HazardModel, AlertModel, TelemetryModel

router = APIRouter(prefix="/reports", tags=["Mission Reports"])

@router.get("/export", summary="Export mission report as CSV or JSON")
def export_report(
    format: str = Query("json", enum=["json", "csv", "html"]),
    db: Session = Depends(get_db)
):
    mission = db.query(MissionModel).order_by(MissionModel.id.desc()).first()
    survivors = db.query(SurvivorModel).all()
    hazards = db.query(HazardModel).all()
    alerts = db.query(AlertModel).all()
    telemetry_count = db.query(TelemetryModel).count()

    report_data = {
        "report_generated_at": datetime.now(timezone.utc).isoformat(),
        "mission_details": {
            "mission_id": mission.mission_id if mission else "N/A",
            "name": mission.name if mission else "Emergency Search",
            "status": mission.status if mission else "UNKNOWN",
            "area_sq_km": mission.area_sq_km if mission else 1.25,
            "coverage_pct": mission.coverage_pct if mission else 65.0,
            "distance_km": mission.distance_km if mission else 4.82,
            "waypoints": mission.waypoint_count if mission else 24
        },
        "drone_id": "DRONE-01",
        "telemetry_points_logged": telemetry_count,
        "survivors": [
            {
                "id": s.survivor_id,
                "priority": s.priority,
                "confidence": s.confidence,
                "lat": s.latitude,
                "lon": s.longitude,
                "rgb_confirmed": s.rgb_confirmed,
                "thermal_confirmed": s.thermal_confirmed,
                "status": s.status,
                "action": s.action_recommendation
            } for s in survivors
        ],
        "hazards": [
            {
                "id": h.hazard_id,
                "category": h.category,
                "severity": h.severity,
                "confidence": h.confidence,
                "lat": h.latitude,
                "lon": h.longitude,
                "status": h.status
            } for h in hazards
        ],
        "alerts_total": len(alerts)
    }

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["RECORD_TYPE", "ID", "LABEL/CATEGORY", "SEVERITY/PRIORITY", "CONFIDENCE", "LATITUDE", "LONGITUDE", "STATUS"])
        
        for s in survivors:
            writer.writerow(["SURVIVOR", s.survivor_id, "Human Detection", s.priority, f"{int(s.confidence*100)}%", s.latitude, s.longitude, s.status])
        for h in hazards:
            writer.writerow(["HAZARD", h.hazard_id, h.category, h.severity, f"{int(h.confidence*100)}%", h.latitude, h.longitude, h.status])
            
        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8')),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=disaster_gcs_mission_report.csv"}
        )

    elif format == "html":
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Disaster Response Mission Report - {report_data['mission_details']['mission_id']}</title>
            <style>
                body {{ font-family: 'Segoe UI', Arial, sans-serif; background: #0b0f19; color: #e2e8f0; padding: 20px; }}
                h1, h2 {{ color: #38bdf8; border-bottom: 1px solid #334155; padding-bottom: 8px; }}
                .card {{ background: #1e293b; border-radius: 8px; padding: 15px; margin-bottom: 20px; border: 1px solid #475569; }}
                table {{ width: 100%; border-collapse: collapse; margin-top: 10px; }}
                th, td {{ border: 1px solid #475569; padding: 8px 12px; text-align: left; }}
                th {{ background: #0f172a; color: #94a3b8; }}
                .critical {{ color: #ef4444; font-weight: bold; }}
                .high {{ color: #f97316; font-weight: bold; }}
            </style>
        </head>
        <body>
            <h1>DISASTER RESPONSE GCS - MISSION REPORT</h1>
            <p><strong>Generated:</strong> {report_data['report_generated_at']}</p>
            
            <div class="card">
                <h2>Mission Overview</h2>
                <p><strong>Mission ID:</strong> {report_data['mission_details']['mission_id']}</p>
                <p><strong>Name:</strong> {report_data['mission_details']['name']}</p>
                <p><strong>Area Covered:</strong> {report_data['mission_details']['area_sq_km']} km² ({report_data['mission_details']['coverage_pct']}%)</p>
                <p><strong>Total Telemetry Points Recorded:</strong> {telemetry_count}</p>
            </div>

            <div class="card">
                <h2>Survivors Located ({len(survivors)})</h2>
                <table>
                    <tr><th>ID</th><th>Priority</th><th>Confidence</th><th>Lat, Lon</th><th>RGB / Thermal</th><th>Status</th><th>Recommended Action</th></tr>
                    {"".join([f"<tr><td>{s['id']}</td><td class='{s['priority'].lower()}'>{s['priority']}</td><td>{int(s['confidence']*100)}%</td><td>{s['lat']}, {s['lon']}</td><td>RGB: {'YES' if s['rgb_confirmed'] else 'NO'} | Thermal: {'YES' if s['thermal_confirmed'] else 'NO'}</td><td>{s['status']}</td><td>{s['action']}</td></tr>" for s in report_data['survivors']])}
                </table>
            </div>

            <div class="card">
                <h2>Hazards Identified ({len(hazards)})</h2>
                <table>
                    <tr><th>ID</th><th>Category</th><th>Severity</th><th>Confidence</th><th>Lat, Lon</th><th>Status</th></tr>
                    {"".join([f"<tr><td>{h['id']}</td><td>{h['category']}</td><td class='{h['severity'].lower()}'>{h['severity']}</td><td>{int(h['confidence']*100)}%</td><td>{h['lat']}, {h['lon']}</td><td>{h['status']}</td></tr>" for h in report_data['hazards']])}
                </table>
            </div>
        </body>
        </html>
        """
        return HTMLResponse(content=html_content)

    return report_data
