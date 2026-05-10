import os
import cv2
import time
import asyncio
from ultralytics import YOLO

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "best.pt")

class InferenceEngine:
    def __init__(self):
        try:
            self.weapon_model = YOLO(MODEL_PATH)
            print(f"Loaded weapon model from {MODEL_PATH} successfully.")
        except Exception as e:
            print(f"Failed to load PyTorch Weapon YOLO model. Please ensure {MODEL_PATH} exists.")
            print(f"Error: {e}")
            self.weapon_model = None

        try:
            # Load the base COCO model for person, cell phone (mobile), handbag, etc.
            self.coco_model = YOLO("yolov8n.pt")
            print("Loaded COCO model (yolov8n.pt) successfully.")
        except Exception as e:
            print(f"Failed to load COCO model: {e}")
            self.coco_model = None

        self.weapon_detection_start_time = None
        self.alert_sent = False
        
        # Frame Skipping logic for massive speedup on laptop CPUs
        self.frame_count = 0
        self.last_detections = []
        self.frame_skip = 3  # Process 1 frame, reuse detections for nearest 2 frames

    def predict(self, frame):
        self.frame_count += 1
        
        # Skip frame inference but return the previous bounding box logic
        if self.frame_count % self.frame_skip != 0:
            return self.last_detections, getattr(self, 'last_alert_info', None)

        detections = []
        weapon_detected_in_frame = False
        max_confidence = 0.0
        
        # Low resolution inference for extreme speed (doesn't change actual camera feed)
        imgsz = 320 
        
        # 1. Evaluate Custom Weapon Model
        if self.weapon_model:
            w_results = self.weapon_model(frame, verbose=False, imgsz=imgsz)
            for r in w_results:
                for box in r.boxes:
                    conf = float(box.conf[0])
                    if conf > 0.4:
                        cls_id = int(box.cls[0])
                        cls_name = self.weapon_model.names[cls_id].lower()
                        x1, y1, x2, y2 = map(float, box.xyxy[0])
                        w, h = x2 - x1, y2 - y1
                        
                        detections.append({
                            "class_id": cls_id,
                            "class": cls_name,
                            "confidence": conf,
                            "bbox": [x1, y1, w, h]
                        })
                        
                        if "weapon" in cls_name or "knife" in cls_name or "gun" in cls_name:
                            weapon_detected_in_frame = True
                            if conf > max_confidence:
                                max_confidence = conf

        # 2. Evaluate Base COCO Model (Person, Handbags, Mobile/Cell Phone)
        if self.coco_model:
            # 0: person, 24: backpack, 26: handbag, 67: cell phone
            c_results = self.coco_model(frame, verbose=False, imgsz=imgsz, classes=[0, 24, 26, 67])
            for r in c_results:
                for box in r.boxes:
                    conf = float(box.conf[0])
                    if conf > 0.4:
                        cls_id = int(box.cls[0])
                        cls_name = self.coco_model.names[cls_id].lower()
                        x1, y1, x2, y2 = map(float, box.xyxy[0])
                        w, h = x2 - x1, y2 - y1
                        
                        detections.append({
                            "class_id": 100 + cls_id,
                            "class": cls_name,
                            "confidence": conf,
                            "bbox": [x1, y1, w, h]
                        })

        # 5 seconds continuous tracking logic for weapon/knife
        alert_info = None
        if weapon_detected_in_frame:
            if self.weapon_detection_start_time is None:
                self.weapon_detection_start_time = time.time()
                self.alert_sent = False
            else:
                elapsed = time.time() - self.weapon_detection_start_time
                if elapsed >= 3.0 and not self.alert_sent:
                    # We have detected a weapon/knife continuously for 5 seconds
                    alert_info = {"type": "weapon", "confidence": max_confidence}
                    self.alert_sent = True
        else:
            # Reset the timer if weapon disappears from frame
            self.weapon_detection_start_time = None
            self.alert_sent = False
            
        self.last_detections = detections
        self.last_alert_info = alert_info
        return detections, alert_info

    def predict_image(self, frame):
        detections = []
        weapon_detected = False
        max_conf = 0.0
        
        if self.weapon_model:
            w_res = self.weapon_model(frame, verbose=False)
            for r in w_res:
                for box in r.boxes:
                    conf = float(box.conf[0])
                    if conf > 0.4:
                        cls_id = int(box.cls[0])
                        cls_name = self.weapon_model.names[cls_id].lower()
                        x1, y1, x2, y2 = map(float, box.xyxy[0])
                        w, h = x2 - x1, y2 - y1
                        
                        detections.append({
                            "class_id": cls_id,
                            "class": cls_name,
                            "confidence": conf,
                            "bbox": [x1, y1, w, h]
                        })
                        if "weapon" in cls_name or "knife" in cls_name or "gun" in cls_name:
                            weapon_detected = True
                            if conf > max_conf:
                                max_conf = conf

        if self.coco_model:
            c_res = self.coco_model(frame, verbose=False, classes=[0, 24, 26, 67])
            for r in c_res:
                for box in r.boxes:
                    conf = float(box.conf[0])
                    if conf > 0.4:
                        cls_id = int(box.cls[0])
                        cls_name = self.coco_model.names[cls_id].lower()
                        x1, y1, x2, y2 = map(float, box.xyxy[0])
                        w, h = x2 - x1, y2 - y1
                        
                        detections.append({
                            "class_id": 100 + cls_id,
                            "class": cls_name,
                            "confidence": conf,
                            "bbox": [x1, y1, w, h]
                        })

        alert_info = None
        if weapon_detected:
            alert_info = {"type": "weapon", "confidence": max_conf}
            
        return detections, alert_info

ml_engine = InferenceEngine()
