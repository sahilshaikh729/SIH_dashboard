import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "Disaster Response Ground Control Station"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Server configuration
    HOST: str = os.getenv("GCS_HOST", "0.0.0.0")
    PORT: int = int(os.getenv("GCS_PORT", "8000"))
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./gcs_database.db")
    
    # Telemetry configuration
    TELEMETRY_HEARTBEAT_TIMEOUT_SECONDS: float = 3.5  # Time before declaring COMM_LOST
    STALE_DATA_THRESHOLD_SECONDS: float = 3.0
    
    # Default map location (Disaster Zone Pune Sector 4)
    DEFAULT_LAT: float = 18.52345
    DEFAULT_LON: float = 73.85621
    
    # Simulation defaults
    SIMULATION_ENABLED_BY_DEFAULT: bool = True

settings = Settings()
