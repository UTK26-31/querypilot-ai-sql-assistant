
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.routes.query import router


app = FastAPI(
    title="QueryPilot",
    description="AI Powered SQL Query Assistant",
    version="1.0.0"
)

# Register API routes
app.include_router(router)


@app.get("/")
def home():
    return {
        "message": "Welcome to QueryPilot",
        "status": "Running",
        "frontend": "/ui"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# Frontend directory
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

# Serve frontend
app.mount(
    "/ui",
    StaticFiles(directory=FRONTEND_DIR, html=True),
    name="frontend"
)
