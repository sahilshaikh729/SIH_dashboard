import datetime
import requests
from config import DETECTION_ENDPOINT, DRONE_ID

def send_example_detection(detection_type: str = "person", confidence: float = 0.94):
    payload = {
        "drone_id": DRONE_ID,
        "type": detection_type,
        "confidence": confidence,
        "latitude": 18.52345,
        "longitude": 73.85621,
        "source": "FUSED",
        "severity": "CRITICAL" if detection_type == "person" else "HIGH",
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
    }
    
    print(f"Sending AI detection packet: {payload['type'].upper()} ({payload['confidence']*100}%)")
    try:
        res = requests.post(DETECTION_ENDPOINT, json=payload, timeout=3.0)
        print(f"Server response ({res.status_code}): {res.json()}")
    except Exception as e:
        print(f"Error sending detection: {e}")

if __name__ == "__main__":
    send_example_detection("person", 0.94)
    send_example_detection("fire", 0.89)
