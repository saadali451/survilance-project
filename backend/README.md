# Smart CCTV Security & Anti-Theft ML System (Backend)

## Features
- FastAPI based asynchronous backend
- Real-time video stream processing using ONNX models (`best.onnx`)
- Object detection for `person, masked_person, weapon, shoplifting`
- Automated Email notifications using SMTP (Gmail)
- Automated SMS notifications using Twilio
- MongoDB integration to log alerts
- Authentication (JWT login & register)
- Upload endpoints for CCTV video file processing

## Modules

- **Auth Module**: `routers/auth_router.py` containing user registration and token generation.
- **Dashboard Module**: `routers/dashboard_router.py` to retrieve the latest CCTV alerts and statistics.
- **ML Service**: `services/ml_service.py` to process the YOLO ONNX model inputs and outputs.
- **Camera/Video Module**: `routers/camera_router.py` configured for both live USB cameras and MP4 video uploads.
- **Notification Service**: `services/notification_service.py` using Twilio and smtplib.

## Installation

1. Create a virtual environment:
```bash
python -m venv venv
.\venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Setup environment variables by copying `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `.env` with your MongoDB URI, Gmail SMTP details, and Twilio credentials.

4. Run the server:
```bash
python main.py
```

## Setup Google App Passwords
Since normal Gmail login is disabled through Python:
1. Enable 2-Factor Authentication on your Google Account.
2. Search for "App Passwords" in Google Account Management.
3. Create a new App Password for "Your App Name".
4. Copy the generated 16-character password into `SMTP_PASSWORD` in your `.env`.

## Endpoints Summary
- **POST** `/auth/register` - Create user
- **POST** `/auth/login` - Obtain JWT
- **GET** `/dashboard/stats` - Summary of alerts & dashboard widget figures
- **GET** `/dashboard/alerts` - List paginated alerts
- **GET** `/camera/live_feed` - Multipart JPEG Stream displaying ML output boxes
- **POST** `/camera/upload_video` - Processes an offline video file and inserts alerts.

## Ensure your model
The model `best.onnx` must be located at the root of the backend folder. It should have inputs matching a standard YOLO image output mapping.
