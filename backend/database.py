import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)

database = client.smart_cctv

# Collections
users_collection = database.get_collection("users")
alerts_collection = database.get_collection("alerts")
video_logs_collection = database.get_collection("video_logs")
