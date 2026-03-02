# Frontend Integration Brief (React + TypeScript + Vite)

Project layout:
- Repo root: couples-app/
- Frontend root: couples-app/frontend/
- Backend is running at: http://localhost:8000
- Frontend dev server: http://localhost:5173
- WebSocket: ws://localhost:8000/ws/chat/<couple_id>/

Goal:
Create a small frontend that proves FE↔BE integration:
- Health check page using REST
- Chat demo page using WebSockets

## Requirements

### 1) Environment
Use env var for API URL:
- Create couples-app/frontend/.env.local.example:
  - VITE_API_URL=http://localhost:8000

Frontend code should use:
- const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

WS URL rules:
- If API_URL starts with http:// => WS base is ws://
- If API_URL starts with https:// => WS base is wss://
- Then connect to `${WS_BASE}/ws/chat/${coupleId}/`

### 2) Files to create

Must create these files:

1) couples-app/frontend/src/lib/api.ts
- A tiny fetch wrapper:
  - get(path)
  - post(path, body)
- JSON headers, error handling, returns parsed JSON

2) couples-app/frontend/src/lib/ws.ts
- A small helper to create a WebSocket connection:
  - connectChat(coupleId, onMessage, onOpen, onClose, onError)
  - sendMessage(ws, messageString)
  - disconnect(ws)

3) couples-app/frontend/src/pages/Health.tsx
- On load, call GET /api/accounts/health/
- Show:
  - "Backend: OK" if ok true
  - Otherwise show error message

4) couples-app/frontend/src/pages/ChatDemo.tsx
UI:
- Input: coupleId (default "test")
- Buttons: Connect / Disconnect
- Input: message
- Button: Send
- List: messages received
Behavior:
- On connect, open WS and append incoming messages to list
- On send, send JSON {"message": "<text>"} to WS

5) couples-app/frontend/src/App.tsx
- Simple routing without external libs is OK (basic buttons + conditional rendering)
  OR use react-router-dom (Claude may choose; if used, must include npm install command)
- Provide navigation between Health and ChatDemo

### 3) Constraints
- Keep code minimal and clean
- No axios required
- Typescript strongly preferred

## Deliverables Claude must output
- Exact file contents for all files above
- Any npm install commands required
- Any Vite config changes ONLY if needed (prefer not)
- Run instructions:
  - npm install
  - npm run dev