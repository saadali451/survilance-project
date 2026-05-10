# SecureVision — Next.js Frontend

AI-powered surveillance dashboard frontend built with Next.js 14, TypeScript, and Tailwind CSS.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Login (calls `POST /auth/login`) |
| `/register` | Register (calls `POST /auth/register`) |
| `/dashboard` | Stats + alerts (calls `GET /dashboard/stats` & `/dashboard/alerts`) |
| `/camera` | Live feed + video upload (calls `GET /camera/live_feed` & `POST /camera/upload_video`) |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit NEXT_PUBLIC_API_URL to point to your FastAPI server

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Backend Integration

Expects a FastAPI server running the following routes:
- `POST /auth/register` — `{ username, email, password }` → `{ id, username, email }`
- `POST /auth/login` — `{ email, password }` → `{ access_token, token_type }`
- `GET /dashboard/stats` — returns `{ total_alerts, shoplifting_alerts, weapon_alerts, recent_alerts }`
- `GET /dashboard/alerts` — returns array of all alerts
- `GET /camera/live_feed` — MJPEG stream
- `POST /camera/upload_video` — multipart form with `file` field

## Authentication

JWT token stored in `localStorage` as `access_token`. Sent as `Authorization: Bearer <token>` header.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Lucide React** icons
