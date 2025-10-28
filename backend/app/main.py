from fastapi import FastAPI
from app.core.database import engine
from app.db import models
from fastapi.middleware.cors import CORSMiddleware
# Corrected imports to grab the 'router' variable from within the modules
from app.features.auth.router import router as auth_router
from app.features.work_sessions.router import router as sessions_router
from app.features.work_sessions.services import ml_predictor
from app.features.work_sessions.services import performance_service

# This command creates all database tables if they don't exist
models.Base.metadata.create_all(bind=engine)

# Load the ML model into memory on application startup
try:
    performance_service.load_model() # <-- Use the new service
except Exception as e:
    print(f"WARNING: Could not load ML model. Error: {e}")

app = FastAPI(
    title="Work Tracker API",
    description="A modular API for tracking work sessions and user well-being.",
    version="2.0.0"
)

# Include the routers from each feature module
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allows all methods (GET, POST, etc.)
    allow_headers=["*"], # Allows all headers
)

app.include_router(auth_router)
app.include_router(sessions_router)

@app.get("/", tags=["Root"])
def read_root():
    return {"message": "Welcome to the Work Tracker API!"}