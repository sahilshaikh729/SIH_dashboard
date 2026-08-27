from fastapi import APIRouter, HTTPException
from app.models.schemas import SimulatorControlReq
from app.simulator.drone_simulator import drone_simulator

router = APIRouter(prefix="/simulator", tags=["Simulator Control"])

@router.get("/status", summary="Get simulator running state")
def get_simulator_status():
    return {
        "running": drone_simulator.running,
        "paused": drone_simulator.paused,
        "comm_loss_simulated": drone_simulator.comm_loss_simulated,
        "gps_loss_simulated": drone_simulator.gps_loss_simulated,
        "battery": drone_simulator.battery,
        "total_detections": drone_simulator.total_detections_count
    }

@router.post("/control", summary="Trigger simulator action")
async def control_simulator(req: SimulatorControlReq):
    action = req.action.lower()
    
    if action == "start":
        await drone_simulator.start()
        return {"status": "started"}
    elif action == "pause":
        drone_simulator.pause()
        return {"status": "paused"}
    elif action == "resume":
        drone_simulator.resume()
        return {"status": "resumed"}
    elif action == "stop":
        drone_simulator.stop()
        return {"status": "stopped"}
    elif action == "inject_survivor":
        res = await drone_simulator.inject_survivor(req.lat, req.lon)
        return {"status": "survivor_injected", "data": res}
    elif action == "inject_hazard":
        cat = req.hazard_type or "Fire"
        res = await drone_simulator.inject_hazard(cat, req.lat, req.lon)
        return {"status": "hazard_injected", "data": res}
    elif action == "low_battery":
        drone_simulator.trigger_low_battery()
        return {"status": "low_battery_triggered"}
    elif action == "gps_loss":
        drone_simulator.set_gps_loss(True)
        return {"status": "gps_loss_enabled"}
    elif action == "restore_gps":
        drone_simulator.set_gps_loss(False)
        return {"status": "gps_restored"}
    elif action == "comm_loss":
        drone_simulator.set_comm_loss(True)
        return {"status": "comm_loss_enabled"}
    elif action == "restore_comm":
        drone_simulator.set_comm_loss(False)
        return {"status": "comm_restored"}
    else:
        raise HTTPException(status_code=400, detail=f"Unknown simulator action: {action}")
