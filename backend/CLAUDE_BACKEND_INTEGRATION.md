# Backend Integration Brief (Django + DRF + Channels)

Project layout:
- Repo root: couples-app/
- Backend root: couples-app/backend/
- Django project name: pulse
- Apps: accounts, couples, plans, chat
- ASGI server: uvicorn pulse.asgi:application

Goal:
Make backend ready for frontend integration (CORS + stable API prefix + WS route).

## Requirements

### 1) Install dependencies
- Add `django-cors-headers` to backend.
- Ensure `channels` and `channels-redis` remain installed.

Commands (run inside venv):
- pip install django-cors-headers

### 2) Configure CORS (local dev)
In: couples-app/backend/pulse/settings.py
- Add "corsheaders" to INSTALLED_APPS
- Add CorsMiddleware near the top of MIDDLEWARE (right after SecurityMiddleware)
- Set:
  - CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]
  - CORS_ALLOW_CREDENTIALS = False (for now)

### 3) Ensure API is under /api/
In: couples-app/backend/pulse/urls.py
- Keep admin at /admin/
- Include app URLs under /api/:
  - /api/accounts/
  - /api/couples/
  - /api/plans/
  - /api/chat/

### 4) Health endpoint
Create/ensure:
- GET /api/accounts/health/ returns JSON: {"ok": true}

Files:
- couples-app/backend/accounts/views.py
- couples-app/backend/accounts/urls.py

### 5) WebSocket routing (Channels)
WebSocket route must be:
- ws://localhost:8000/ws/chat/<couple_id>/

Ensure these exist and are wired:
- couples-app/backend/pulse/routing.py
- couples-app/backend/chat/consumers.py
- couples-app/backend/pulse/asgi.py uses ProtocolTypeRouter with websocket route

Consumer behavior (MVP):
- Connect to group "couple_<couple_id>"
- On receive {"message": "..."} broadcast to group and send to all clients as {"message": "..."}.

### 6) Run instructions (for local)
- Backend runs at http://localhost:8000
- For WebSockets: ws://localhost:8000/ws/chat/test/

Preferred run command:
- uvicorn pulse.asgi:application --reload --host 0.0.0.0 --port 8000

## Deliverables Claude must output
- Exact code changes with full file contents for:
  - pulse/settings.py (only relevant sections if big; but include the exact added lines)
  - pulse/urls.py
  - accounts/views.py
  - accounts/urls.py
  - pulse/asgi.py
  - pulse/routing.py
  - chat/consumers.py
- Any new files created with their paths
- pip command(s) needed

No vague guidance; provide copy-pastable code.