import asyncio
from fastapi import APIRouter, File, UploadFile, Depends, HTTPException
from fastapi.responses import StreamingResponse
import cv2
import time
from services.ml_service import ml_engine
from services.notification_service import trigger_alerts
from database import alerts_collection, users_collection
from auth import get_current_user
from datetime import datetime
import os

router = APIRouter(prefix="/camera", tags=["camera"])

async def check_alerts_and_trigger(activity, confidence, target_email: str = None, target_phone: str = None):
    # Log Alert to DB
    alert_doc = {
        "type": activity,
        "confidence": confidence,
        "timestamp": datetime.utcnow(),
        "notified": True
    }
    await alerts_collection.insert_one(alert_doc)
    
    # Use trigger_alerts with specific user settings
    await trigger_alerts(activity, confidence * 100, target_email, target_phone)

def process_frame_sync(frame, target_email: str = None, target_phone: str = None):
    # 1. Update predict to output alert details (if ANY 5s threshold met)
    detections, alert_info = ml_engine.predict(frame)
    current_time = time.time()
    
    for det in detections:
        activity = det.get("class", "").lower()
        confidence = det.get("confidence", 0.0)
        
        bbox = det.get("bbox")
        if bbox:
            x, y, w, h = int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])
            
            # Color logic: Red for weapons, Green for anything else (person, bag, etc.)
            is_threat = any(threat in activity for threat in ["weapon", "knife", "gun"])
            color = (0, 0, 255) if is_threat else (0, 255, 0)
            
            cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)
            cv2.putText(frame, activity.upper(), (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)
        
    # 2. 5s Continuous Alert Trigger logic handled by ml_engine!
    if alert_info is not None:
        alert_type = alert_info.get("type", "weapon")
        alert_confidence = alert_info.get("confidence", 0.99)
        try:
            loop = asyncio.get_running_loop()
            loop.create_task(check_alerts_and_trigger(alert_type, alert_confidence, target_email, target_phone))
        except RuntimeError:
            pass

    return frame

async def generate_frames_async(target_email: str = None, target_phone: str = None):
    # Determine camera index (0 for laptop, 1+ for USB cams)
    raw_idx = os.getenv("CAMERA_INDEX")
    camera_idx = int(raw_idx) if raw_idx else 0
    print(f"DEBUG: CAMERA_INDEX from env: '{raw_idx}', Using index: {camera_idx}")

    def open_camera(index, backend=None):
        if backend is None:
            return cv2.VideoCapture(index)
        return cv2.VideoCapture(index, backend)

    cap = open_camera(camera_idx, cv2.CAP_DSHOW)
    if not cap.isOpened():
        print(f"DEBUG: Could not open camera index {camera_idx} with CAP_DSHOW, trying default backend...")
        cap = open_camera(camera_idx)

    if not cap.isOpened():
        print(f"Error: Could not open video device index {camera_idx}")
        raise HTTPException(status_code=500, detail=f"Could not open camera index {camera_idx}")

    success, frame = cap.read()
    if not success or frame is None:
        print(f"DEBUG: Camera opened for index {camera_idx} but first frame could not be read. Trying fallback index 0...")
        cap.release()
        cap = open_camera(0, cv2.CAP_DSHOW)
        if not cap.isOpened():
            cap = open_camera(0)
        if not cap.isOpened():
            print("Error: Could not open fallback camera index 0")
            raise HTTPException(status_code=500, detail="Could not read from camera device")

        success, frame = cap.read()
        if not success or frame is None:
            cap.release()
            print("Error: Could not read first frame from fallback camera index 0")
            raise HTTPException(status_code=500, detail="Could not read from camera device")

    try:
        while True:
            if frame is None:
                break

            frame = process_frame_sync(frame, target_email, target_phone)
            ret, buffer = cv2.imencode('.jpg', frame)
            if not ret:
                print('DEBUG: Failed to encode frame to JPEG')
                break

            frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

            success, frame = cap.read()
            if not success or frame is None:
                print('DEBUG: Frame read failed during streaming, ending generator')
                break

            await asyncio.sleep(0.01) # Yield to event loop
    finally:
        cap.release()

@router.get("/live_feed")
async def live_feed(current_user: dict = Depends(get_current_user)):
    # Feed is now secured and uses the logged-in user's alert settings
    target_email = current_user.get("target_email") or current_user.get("email")
    target_phone = current_user.get("target_phone")
    return StreamingResponse(generate_frames_async(target_email, target_phone), media_type="multipart/x-mixed-replace; boundary=frame")

@router.post("/upload_video")
async def process_uploaded_video(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    temp_dir = os.path.join(os.path.dirname(__file__), "..", "temp_files")
    os.makedirs(temp_dir, exist_ok=True)
    temp_file = os.path.join(temp_dir, file.filename)
    
    target_email = current_user.get("target_email") or current_user.get("email")
    target_phone = current_user.get("target_phone")

    with open(temp_file, "wb") as buffer:
        buffer.write(await file.read())
        
    cap = cv2.VideoCapture(temp_file)
    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            break
        process_frame_sync(frame, target_email, target_phone)
        await asyncio.sleep(0) # yield
        
    cap.release()
    os.remove(temp_file)
    return {"message": "Video processed successfully. Check dashboard for alerts."}

def process_image_sync(frame, target_email: str = None, target_phone: str = None):
    detections, alert_info = ml_engine.predict_image(frame)
    current_time = time.time()
    for det in detections:
        activity = det.get("class", "").lower()
        bbox = det.get("bbox")
        if bbox:
            x, y, w, h = int(bbox[0]), int(bbox[1]), int(bbox[2]), int(bbox[3])
            is_threat = any(threat in activity for threat in ["weapon", "knife", "gun"])
            color = (0, 0, 255) if is_threat else (0, 255, 0)
            cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)
            cv2.putText(frame, activity.upper(), (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)
    
    if alert_info is not None:
        alert_type = alert_info.get("type", "weapon")
        alert_confidence = alert_info.get("confidence", 0.99)
        try:
            loop = asyncio.get_running_loop()
            loop.create_task(check_alerts_and_trigger(alert_type, alert_confidence, target_email, target_phone))
        except RuntimeError:
            pass
    return frame

@router.post("/upload_image")
async def process_uploaded_image(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    from fastapi.responses import Response
    import numpy as np

    target_email = current_user.get("target_email") or current_user.get("email")
    target_phone = current_user.get("target_phone")

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if frame is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Invalid image file")

    processed_frame = process_image_sync(frame, target_email, target_phone)
    
    ret, buffer = cv2.imencode('.jpg', processed_frame)
    if not ret:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail="Failed to process image")
        
    return Response(content=buffer.tobytes(), media_type="image/jpeg")
