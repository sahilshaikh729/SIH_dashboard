import time
import datetime
import math
import requests
import sys
from config import BACKEND_HOST, BACKEND_PORT, TELEMETRY_ENDPOINT, DRONE_ID, TELEMETRY_INTERVAL_SECONDS

def generate_pi_telemetry(step_index: int):
    """Simulates real onboard sensors (MAVLink/GPS/Battery reader) reading hardware state."""
    angle = step_index * 0.05
    lat = 18.52345 + 0.002 * math.sin(angle)
    lon = 73.85621 + 0.003 * math.cos(angle)
    heading = (math.degrees(angle) + 90) % 360

    return {
        "drone_id": DRONE_ID,
        "latitude": round(lat, 6),
        "longitude": round(lon, 6),
        "altitude": 32.5,
        "speed": 8.2,
        "heading": round(heading, 1),
        "battery": 78,
        "voltage": 24.6,
        "current_a": 6.2,
        "gps_satellites": 15,
        "flight_mode": "AUTO",
        "roll": round(math.sin(angle * 2) * 3.0, 1),
        "pitch": round(math.cos(angle * 2) * 2.0, 1),
        "yaw": round(heading, 1),
        "signal_rssi": -65,
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
    }

def main():
    print(f"==================================================")
    print(f"Raspberry Pi Telemetry Client Starting")
    print(f"Target GCS Backend: {TELEMETRY_ENDPOINT}")
    print(f"Drone ID: {DRONE_ID}")
    print(f"Frequency: {TELEMETRY_INTERVAL_SECONDS} sec")
    print(f"==================================================")

    step = 0
    consecutive_failures = 0

    # Local fallback URL if primary IP fails
    target_urls = [
        TELEMETRY_ENDPOINT,
        f"http://127.0.0.1:{BACKEND_PORT}/api/telemetry"
    ]
    active_url_idx = 0

    while True:
        step += 1
        data = generate_pi_telemetry(step)
        url = target_urls[active_url_idx]

        try:
            response = requests.post(url, json=data, timeout=2.5)
            if response.status_code == 200:
                print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] TELEMETRY SENT OK -> {data['latitude']}, {data['longitude']} (Bat: {data['battery']}%)")
                consecutive_failures = 0
            else:
                print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] HTTP ERROR {response.status_code}: {response.text}")
        except requests.exceptions.RequestException as e:
            consecutive_failures += 1
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] CONNECTION ERROR ({consecutive_failures}x): Cannot reach backend at {url}")
            print(f"  --> Retrying in {TELEMETRY_INTERVAL_SECONDS}s. Continuing onboard operation without crash.")
            
            # Switch target URL retry fallback if unreachable
            if consecutive_failures > 3 and len(target_urls) > 1:
                active_url_idx = (active_url_idx + 1) % len(target_urls)
                print(f"  --> Switching target URL fallback to: {target_urls[active_url_idx]}")

        time.sleep(TELEMETRY_INTERVAL_SECONDS)

if __name__ == "__main__":
    main()
