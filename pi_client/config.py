import os

# Configurable backend host/port via environment variables
# If BACKEND_HOST env var is set, use it. Otherwise default to localhost for development or 192.168.1.10
BACKEND_HOST = os.getenv("BACKEND_HOST", "127.0.0.1")
BACKEND_PORT = os.getenv("BACKEND_PORT", "8000")

BACKEND_URL = f"http://{BACKEND_HOST}:{BACKEND_PORT}/api"
TELEMETRY_ENDPOINT = f"{BACKEND_URL}/telemetry"
DETECTION_ENDPOINT = f"{BACKEND_URL}/detections"

DRONE_ID = os.getenv("DRONE_ID", "DRONE-01")
TELEMETRY_INTERVAL_SECONDS = float(os.getenv("TELEMETRY_INTERVAL", "1.0"))
