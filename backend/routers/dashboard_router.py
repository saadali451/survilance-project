from fastapi import APIRouter, Depends
from auth import get_current_user
from database import alerts_collection, users_collection
from models import AlertSettings

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    total_alerts = await alerts_collection.count_documents({})
    shoplifting_alerts = await alerts_collection.count_documents({"type": "shoplifting"})
    weapon_alerts = await alerts_collection.count_documents({"type": "weapon"})
    
    recent_alerts = await alerts_collection.find().sort("timestamp", -1).limit(10).to_list(10)
    for alert in recent_alerts:
        alert["id"] = str(alert["_id"])
        del alert["_id"]

    return {
        "total_alerts": total_alerts,
        "shoplifting_alerts": shoplifting_alerts,
        "weapon_alerts": weapon_alerts,
        "recent_alerts": recent_alerts
    }

@router.get("/alerts")
async def get_all_alerts(current_user: dict = Depends(get_current_user)):
    alerts_cursor = alerts_collection.find().sort("timestamp", -1)
    alerts = await alerts_cursor.to_list(length=100)
    for alert in alerts:
        alert["id"] = str(alert["_id"])
        del alert["_id"]
    return alerts

@router.get("/settings", response_model=AlertSettings)
async def get_alert_settings(current_user: dict = Depends(get_current_user)):
    user = await users_collection.find_one({"email": current_user["email"]})
    
    # Return defaults if not set yet, fallback to main email instead of empty string to pass Pydantic EmailStr validation
    return {
        "target_email": user.get("target_email") or current_user["email"],
        "target_phone": user.get("target_phone") or ""
    }

@router.post("/settings")
async def update_alert_settings(settings: AlertSettings, current_user: dict = Depends(get_current_user)):
    await users_collection.update_one(
        {"email": current_user["email"]},
        {
            "$set": {
                "target_email": settings.target_email,
                "target_phone": settings.target_phone,
            }
        }
    )
    return {"message": "Alert settings updated successfully"}
