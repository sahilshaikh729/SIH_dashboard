import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app.database.init_db import init_db
from app.database.session import get_db, SessionLocal
from app.websocket.manager import manager
from app.services.telemetry_service import check_telemetry_heartbeat
from app.simulator.drone_simulator import drone_simulator

from app.api.telemetry import router as telemetry_router
from app.api.detections import router as detections_router
from app.api.alerts import router as alerts_router
from app.api.missions import router as missions_router
from app.api.simulator import router as simulator_router
from app.api.system import router as system_router
from app.api.reports import router as reports_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("gcs_main")

async def heartbeat_background_loop():
    """Periodic background monitor checking for telemetry timeouts."""
    while True:
        await asyncio.sleep(2.0)
        db = SessionLocal()
        try:
            await check_telemetry_heartbeat(db)
        except Exception as e:
            logger.error(f"Heartbeat monitor error: {e}")
        finally:
            db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Initialize SQLite Database Tables & Seed Data
    logger.info("Initializing SQLite database...")
    init_db()

    # 2. Start Background Heartbeat Monitor Task
    heartbeat_task = asyncio.create_task(heartbeat_background_loop())

    # 3. Start Default Simulator if configured
    if settings.SIMULATION_ENABLED_BY_DEFAULT:
        logger.info("Auto-starting background drone simulator...")
        await drone_simulator.start()

    yield

    # Shutdown logic
    logger.info("Shutting down background tasks...")
    heartbeat_task.cancel()
    drone_simulator.stop()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan
)

# Configure CORS so local dashboard browser/desktop can connect from any port/IP
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include REST API Routers
app.include_router(telemetry_router, prefix=settings.API_V1_STR)
app.include_router(detections_router, prefix=settings.API_V1_STR)
app.include_router(alerts_router, prefix=settings.API_V1_STR)
app.include_router(missions_router, prefix=settings.API_V1_STR)
app.include_router(simulator_router, prefix=settings.API_V1_STR)
app.include_router(system_router, prefix=settings.API_V1_STR)
app.include_router(reports_router, prefix=settings.API_V1_STR)

# Real-time WebSocket Endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep socket alive and process incoming messages if client sends commands over WS
            data = await websocket.receive_text()
            logger.debug(f"Received WS text: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.warning(f"WebSocket error: {e}")
        manager.disconnect(websocket)

@app.get("/", summary="Root health endpoint")
def read_root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "websocket": "ws://HOST:PORT/ws",
        "docs": "/docs"
    }
