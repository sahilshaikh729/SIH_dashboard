# Autonomous Disaster Response Drone Ground Control Station (GCS)

A real, working desktop Ground Control Station (GCS) designed for AI-powered autonomous disaster response drones. Built with a high-contrast emergency response UI, an asynchronous FastAPI backend backed by SQLite, WebSocket real-time event broadcasting, an interactive telemetry simulator with fault injection, and a dedicated Raspberry Pi client script over local Wi-Fi networks.

---

## 🏗️ System Architecture

```
                    +--------------------------------+
                    |        AUTONOMOUS DRONE        |
                    |   (Raspberry Pi + Edge AI)     |
                    +---------------+----------------+
                                    |
                           Wi-Fi / Local Network
                        HTTP POST /api/telemetry
                                    |
                                    v
            +------------------------------------------------+
            |      LAPTOP GROUND CONTROL STATION BACKEND     |
            |              (FastAPI + Uvicorn)               |
            +-------+--------------------------------+-------+
                    |                                |
              SQLite Database                 WebSocket (ws://)
           (gcs_database.db)                 Event Broadcasts
                    |                                |
                    v                                v
            +---------------+----------------+---------------+
            |  REACT + TYPESCRIPT + MAPLIBRE GL DASHBOARD   |
            |           (Real-time emergency UI)             |
            +------------------------------------------------+
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: 3.10+
- **Node.js**: v18+ (with `npm`)
- **Operating System**: Windows, Linux, or macOS

---

### Step 1: Backend Setup & Execution
1. Open a terminal in the project root directory:
   ```bash
   cd c:\Users\Admin\Desktop\Dashboard
   ```
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Launch the Ground Control Station Backend:
   ```bash
   python backend/start_backend.py
   ```
   *The backend will automatically start listening on `http://0.0.0.0:8000` (WebSocket at `ws://0.0.0.0:8000/ws`) and auto-initialize the SQLite database with default disaster response seed data and start the background simulator loop.*

---

### Step 2: Frontend Dashboard Setup & Execution
1. Open a second terminal window:
   ```bash
   cd c:\Users\Admin\Desktop\Dashboard/frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your web browser at:
   ```
   http://localhost:5173
   ```

---

### Step 3: Connecting a Physical Raspberry Pi over Wi-Fi

#### 1. Connect Both Devices to the Same Local Network
Connect your Ground Control Station laptop and your onboard Raspberry Pi to the same Wi-Fi router or laptop hotspot.

#### 2. Find Your Laptop's IP Address
- On Windows: Run `ipconfig` in Command Prompt (e.g., `192.168.1.10`).
- On Linux/macOS: Run `ifconfig` or `ip a`.

#### 3. Configure and Launch the Raspberry Pi Client
On the Raspberry Pi:
```bash
cd pi_client
pip install -r requirements.txt

# Export your laptop Ground Station IP
export BACKEND_HOST="192.168.1.10"
export BACKEND_PORT="8000"

# Start periodic telemetry sending (1Hz)
python send_telemetry.py
```

To send an AI detection event from the Raspberry Pi:
```bash
python send_detection.py
```

---

## 🧪 Simulator & Fault Testing Mode

The GCS includes an interactive simulator built directly into the backend.

### Simulator Actions (via Dashboard or REST API)
- **Start / Pause / Resume**: Control flight simulation loop.
- **Inject Survivor**: Generates a new survivor detection, triggers AI priority score calculation, creates a critical alert, and broadcasts a `survivor_detected` WebSocket event.
- **Inject Hazard**: Generates an active hazard (Fire, Flood, Smoke, Debris) with safety perimeter recommendations.
- **Low Battery**: Triggers low battery warning alert.
- **GPS Loss**: Drops satellite fix to 0 to simulate signal loss.
- **Communication Loss**: Temporarily halts telemetry sending to test Ground Station `CONNECTION LOST` status handling and stale data warnings.
- **Restore Connection**: Resumes telemetry sending and broadcasts `communication_restored`.

---

## 🖥️ Ground Control Station Navigation Menu (15 Views)

1. **Dashboard**: Main Tactical Situation Command Center (Interactive Map, RGB/Thermal Live Stream, Simulator Control Panel, Telemetry Charts, Survivor Queue, Recent Alerts).
2. **Live Map**: Fullscreen multi-layer Leaflet / MapLibre map with layer toggles (Drone, Flight Path, Survivors, Hazards, Coverage Area, Safe/No-Fly Zones).
3. **Mission Planner**: Autonomous search pattern generator (Lawnmower/Grid, Perimeter, Custom Waypoints), altitude/speed settings, and upload/start/pause/abort controls.
4. **Live Video**: Dual-stream RGB & FLIR Radiometric Thermal video simulation matrix with AI bounding box overlays.
5. **AI Detections**: Searchable log table of all onboard target detections.
6. **Survivors**: AI-assisted decision-support triage queue for survivor recovery.
7. **Hazards**: Disaster hazard register categorized by type and severity.
8. **Alerts**: Emergency Alert Center with severity filter (Critical, High, Medium, Low) and Acknowledge/Resolve actions.
9. **Telemetry**: Primary flight display (PFD) gauges, pitch/roll/yaw attitude, and historical trends.
10. **Communications**: Telemetry link health monitor, latency ms, packet loss, RSSI, and Pi setup guide.
11. **Edge AI**: Real-time onboard Raspberry Pi YOLOv8 engine metrics (FPS, Latency, CPU, RAM, Temp).
12. **Mission History**: Table of historical flight logs and coverage statistics.
13. **Mission Replay**: Black-box mission timeline playback player with 1x, 2x, 4x speed controls and scrubbing.
14. **Reports**: Incident After-Action Report Exporter (JSON, CSV, Printable HTML/PDF).
15. **Settings**: Configurable backend REST/WebSocket URL endpoints and map tiles.

---

## 📡 Structured WebSocket Events (`ws://HOST:PORT/ws`)

| Event Type | Payload Description |
|---|---|
| `telemetry_update` | Real-time 1Hz drone telemetry (lat, lon, alt, speed, battery, heading, satellites, flight mode) |
| `communication_lost` | Triggered when telemetry heartbeat times out (>3.5s). Marks data as STALE. |
| `communication_restored` | Triggered when telemetry resumes. Clears stale warning banner. |
| `survivor_detected` | New survivor object with AI priority score and recommended rescue action |
| `hazard_detected` | New hazard flag (Flood, Fire, Smoke, Debris) |
| `alert_created` | Emergency alert broadcast |
| `mission_started` | Active search pattern execution start signal |

---

## 🛠️ REST API Endpoints

- `POST /api/telemetry` - Ingest drone telemetry from Pi or Simulator
- `GET /api/telemetry/latest` - Fetch latest telemetry reading
- `GET /api/telemetry/history` - Fetch historical telemetry sequence
- `POST /api/detections` - Ingest AI target detection from Pi
- `GET /api/survivors` - Fetch survivor priority list
- `GET /api/hazards` - Fetch active hazard list
- `GET /api/alerts` - Fetch emergency alerts
- `POST /api/alerts/{id}/acknowledge` - Acknowledge alert
- `POST /api/alerts/{id}/resolve` - Resolve alert
- `GET /api/missions` - List missions
- `POST /api/missions` - Create search pattern & waypoints
- `POST /api/missions/start` - Execute active mission
- `POST /api/simulator/control` - Control simulator actions (inject survivor, comm loss, etc.)
- `GET /api/reports/export` - Export mission report (JSON, CSV, HTML)
