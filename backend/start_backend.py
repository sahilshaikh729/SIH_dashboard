import uvicorn
from app.config import settings

if __name__ == "__main__":
    print(f"==================================================")
    print(f"Starting Ground Control Station Backend")
    print(f"Host: {settings.HOST}")
    print(f"Port: {settings.PORT}")
    print(f"API Docs: http://localhost:{settings.PORT}/docs")
    print(f"WebSocket: ws://localhost:{settings.PORT}/ws")
    print(f"==================================================")
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=False)
