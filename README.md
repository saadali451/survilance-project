# SecureVision — AI-Powered Surveillance Platform

SecureVision is a full-stack, state-of-the-art AI surveillance platform. It is designed to perform real-time video stream processing and threat detection (such as weapons, shoplifting, and masked people). Upon detecting a high-confidence threat, it immediately triggers multi-channel automated notifications (SMS and Email) and logs events to a powerful dashboard.

## Project Structure

This repository is split into two primary components:

*   **[`/backend`](./backend/README.md):** The core AI inference and API engine built on **FastAPI (Python)**.
    *   Runs the ONNX YOLO Machine Learning model for object detection.
    *   Handles Live USB camera feeds and offline video upload processing.
    *   Connects to **MongoDB** to record security incidents and user configurations.
    *   Handles **Twilio** (SMS) and **SMTP** (Email) alerts.
*   **[`/securevision-frontend/securevision`](./securevision-frontend/securevision/README.md):** The user-facing dashboard built on **Next.js 14 (React) & Tailwind CSS**.
    *   A beautifully designed, dark-themed control center.
    *   Allows users to monitor Live MJPEG video feeds.
    *   Provides analytical statistics on detected threats.
    *   Includes settings panels for dynamically configuring alert endpoints.

---

## 🚀 Quick Start Guide

To run the full SecureVision stack locally, you need to set up both environments in separate terminal windows.

### 1. Start the Backend (API & AI Inference Engine)
The backend requires Python and an ML model file (`best.onnx`) placed at the root of the backend folder.

```bash
cd backend

# Setup Virtual Environment
python -m venv venv
.\venv\Scripts\activate   # (On Windows)

# Install Dependencies
pip install -r requirements.txt

# Configure Environment
cp .env.example .env      # Edit .env with your MongoDB, Twilio, and SMTP credentials

# Run the FastAPI Server
python main.py
```
*The backend server will run at `http://localhost:8000`*

### 2. Start the Frontend (Web Dashboard)
The frontend requires Node.js and a package manager (pnpm/npm/yarn).

```bash
cd securevision-frontend/securevision

# Install Dependencies (using pnpm for this project)
npm install

# Configure Environment
cp .env.example .env.local  # Ensure NEXT_PUBLIC_API_URL points to the backend
# Example: NEXT_PUBLIC_API_URL=http://localhost:8000

# Run the Next.js Development Server
npm run dev
```
*The web dashboard will run at `http://localhost:3000`*

---

## 🔒 Tech Stack & Architecture

- **Machine Learning**: YOLOv8 ONNX object detection model, OpenCV
- **Backend API**: Python, FastAPI, Passlib (Bcrypt), PyJWT, Uvicorn
- **Frontend App**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS, React Hook Form, Lucide React
- **Database**: MongoDB (motor asynchronous driver)
- **External Services**: Twilio (SMS dispatch), Google SMTP (Email dispatch)

For deeper configuration details and specific API endpoint routing, please consult the individual README files located in the `backend` and `frontend` subdirectories.
"# survilance-project" 
"# survilance-project" 
"# survilance-project" 
