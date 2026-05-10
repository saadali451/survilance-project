import os
import uvicorn
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth_router, dashboard_router, camera_router
from database import client

app = FastAPI(
    title="Smart CCTV Security & Anti-Theft ML System",
    description="Real-time CCTV monitoring backend using FastAPI and ONNX.",
    version="1.0.0"
)

# CORS configuration
origins = [
    "*",
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:8000",
    "http://localhost:5173", # Vite
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(dashboard_router.router)
app.include_router(camera_router.router)

@app.on_event("startup")
async def startup_db_client():
    pass # DB is initialized globally, but good for connection pooling later

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Smart CCTV API. Access /docs for API documentation."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
