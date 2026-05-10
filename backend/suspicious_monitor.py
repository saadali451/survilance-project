import cv2
import os
from ultralytics import YOLO

# --- CONFIGURATION ---
# Load Models
surveillance_model = YOLO("yolo11n.pt") 
weapon_model_path = r"c:\Users\bh\Desktop\model tra\runs\detect\weapon_detection_model2\weights\best.pt"

SURVEILLANCE_CLASSES = [0, 24, 26, 28, 67]

def monitor_activity(source=1):
    print("Loading models for CPU...")
    if not os.path.exists(weapon_model_path):
        return
    weapon_model = YOLO(weapon_model_path)
    
    cap = cv2.VideoCapture(1, cv2.CAP_DSHOW)
    if not cap.isOpened() or not cap.read()[0]:
        cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

    print("--- Starting Surveillance & Weapon Monitor (CPU Optimized) ---")

    # Tracking variables for Frame Skipping
    frame_skip = 2  # Process 1 frame, skip 2 frames (massive CPU boost)
    frame_count = 0
    
    # Store the last known detections so the video looks smooth
    last_weapons = []
    last_surv_items = []
    global_alert = False

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret: break
        
        frame_count += 1
        
        # 1. RUN INFERENCE (Only every 3rd frame to save Laptop CPU)
        if frame_count % frame_skip == 0:
            # Explicitly force CPU and lower image size to 416x416 for faster speed
            s_results = surveillance_model(frame, classes=SURVEILLANCE_CLASSES, verbose=False, device='cpu', imgsz=416)
            w_results = weapon_model(frame, verbose=False, device='cpu', imgsz=416)

            last_weapons.clear()
            last_surv_items.clear()
            global_alert = False
            
            # Parse Weapons
            for r in w_results:
                for b in r.boxes:
                    if b.conf[0] > 0.4:
                        x1, y1, x2, y2 = map(int, b.xyxy[0])
                        label = weapon_model.names[int(b.cls[0])].upper()
                        last_weapons.append({'box': (x1, y1, x2, y2), 'label': label})

            # Parse Persons & Bags
            for r in s_results:
                for box in r.boxes:
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    cls_id = int(box.cls[0])
                    item_name = surveillance_model.names[cls_id]
                    last_surv_items.append({'box': (x1, y1, x2, y2), 'cls_id': cls_id, 'name': item_name})

        # 2. DRAWING & LOGIC (Happens every single frame so video is 30 FPS smooth)
        armed_centers = [((w['box'][0]+w['box'][2])//2, (w['box'][1]+w['box'][3])//2) for w in last_weapons]

        for w in last_weapons:
            x1, y1, x2, y2 = w['box']
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
            cv2.putText(frame, f"DANGER: {w['label']}", (x1, y1-5), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

        for s in last_surv_items:
            x1, y1, x2, y2 = s['box']
            
            if s['cls_id'] == 0: # Person
                is_armed = any(x1-20 < cx < x2+20 and y1-20 < cy < y2+20 for cx, cy in armed_centers)
                if is_armed:
                    color, label = (0, 165, 255), "ARMED SUSPECT"
                    global_alert = True
                else:
                    color, label = (0, 255, 0), "Person"
                    
                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(frame, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, color, 2)
            else: # Bags, Phones
                cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 255, 0), 1)
                cv2.putText(frame, s['name'], (x1, y1-5), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 255, 0), 1)

        # 3. GLOBAL ALERT
        if global_alert or len(last_weapons) > 0:
            cv2.rectangle(frame, (0,0), (frame.shape[1], 40), (0,0,255), -1)
            cv2.putText(frame, "HIGH ALERT: WEAPON DETECTED", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255,255,255), 2)

        cv2.imshow("Laptop Optimized Surveillance", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'): break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    monitor_activity()
