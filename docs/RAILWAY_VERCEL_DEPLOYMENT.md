# Production Deployment Guide: Railway + Vercel

## Architecture Overview

Your application deploys to **two platforms**:

```
Couples App (Monorepo)
├── backend/        → Deployed to Railway
├── Frontend/       → Deployed to Vercel
└── docker-compose.yml (local dev)

Production URLs:
├── Frontend: https://yourapp.vercel.app
└── Backend API: https://yourapp-api.railway.app
```

## Deployment Summary

| Component | Platform | Purpose |
|-----------|----------|---------|
| **Backend (Django)** | Railway | REST API, Database |
| **Frontend (React)** | Vercel | Web UI, Served on CDN |
| **Database** | Railway | PostgreSQL (managed) |

---

## Part 1: Deploy Backend to Railway

### Files Ready:
- ✓ `backend/Dockerfile` (multi-stage)
- ✓ `backend/docker/entrypoint.sh` (migrations)
- ✓ `railway.json` (config)
- ✓ `pulse/settings.py` (production ready)

### Steps:

1. **Go to Railway Dashboard**
   - Create new project from GitHub
   - Select your repository

2. **Add PostgreSQL Service**
   - Click "Add Service" → Select PostgreSQL
   - Railway auto-provisions database

3. **Set Environment Variables**
   ```
   DEBUG=False
   SECRET_KEY=[generate-strong-key]
   ALLOWED_HOSTS=*.railway.app,*.up.railway.app,yourapp.vercel.app
   CORS_ALLOWED_ORIGINS=https://yourapp.vercel.app
   ```

4. **Check Deployment**
   - Railway auto-deploys on push
   - Get your URL: `https://[project-id].railway.app`
   - Test: `GET https://[your-url]/api/couples/me/`

### Result:
✓ Backend API running at: `https://yourapp-api.railway.app`
✓ PostgreSQL database ready
✓ Admin panel at: `https://yourapp-api.railway.app/admin/`

---

## Part 2: Deploy Frontend to Vercel

### Files Ready:
- ✓ `Frontend/Dockerfile` (not used by Vercel, but for local dev)
- ✓ `Frontend/vercel.json` (config)
- ✓ `Frontend/package.json` (dependencies)
- ✓ Vite app in `Frontend/src`

### Steps:

1. **Go to Vercel Dashboard**
   - Click "Add New" → "Project"
   - Import from GitHub (same repo)

2. **Configure Project**
   - **Framework Preset:** Vite
   - **Project Name:** couples-app (or your choice)
   - **Root Directory:** Frontend ← **IMPORTANT**
   - Click "Deploy"

3. **Add Environment Variables**
   - Go to project settings → Environment Variables
   - Add:
     ```
     VITE_API_URL=https://yourapp-api.railway.app/api
     ```

4. **Verify Deployment**
   - Vercel deploys automatically
   - Get your URL: `https://yourapp.vercel.app`
   - Frontend should load and connect to backend

### Result:
✓ Frontend running at: `https://yourapp.vercel.app`
✓ Connected to backend API
✓ Deployed on Vercel's CDN (fast!)

---

## Environment Variables Reference

### Railway Backend (.env for local, set in Railway dashboard)
```bash
DEBUG=False
SECRET_KEY=[generate-strong-key]
ALLOWED_HOSTS=*.railway.app,yourapp.vercel.app
CORS_ALLOWED_ORIGINS=https://yourapp.vercel.app
DATABASE_URL=[auto-provided]
```

### Vercel Frontend (set in Vercel dashboard)
```bash
VITE_API_URL=https://yourapp-api.railway.app/api
```

### Local Development (.env for backend)
```bash
DEBUG=True
SECRET_KEY=django-insecure-...
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=couples_db
DB_USER=couples_user
DB_PASSWORD=couples_password_123
```

---

## Deployment Workflow

### Local Development
```bash
# Terminal 1: Start all services locally
docker-compose up -d

# Access:
# - Frontend: http://localhost:5173
# - Backend: http://localhost:8000
# - Database: localhost:5433
```

### Production Deployment
```bash
# 1. Make changes
echo "code changes"

# 2. Commit & push
git add .
git commit -m "Feature: add love letters"
git push origin main

# 3. Auto-deployment happens:
#    - Railway detects push → builds backend/Dockerfile → runs migrations
#    - Vercel detects push → builds Frontend/ → deploys to CDN

# 4. Your app is live!
# Frontend: https://yourapp.vercel.app
# Backend: https://yourapp-api.railway.app
```

---

## File Structure for Production

```
couples-app/
├── .github/
│   └── workflows/           # CI/CD pipelines (optional)
│
├── backend/
│   ├── Dockerfile           ← Railway uses this (production stage)
│   ├── docker/
│   │   └── entrypoint.sh   ← Runs migrations on startup
│   ├── requirements.txt
│   ├── pulse/
│   │   ├── settings.py     ← Production-ready settings
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── manage.py
│
├── Frontend/
│   ├── Dockerfile          ← For local Docker dev (not used by Vercel)
│   ├── vercel.json         ← Vercel config
│   ├── vite.config.js
│   ├── package.json
│   ├── src/
│   └── index.html
│
├── railway.json            ← Railway backend config
├── docker-compose.yml      ← Local dev (all services)
├── .dockerignore
├── .railwayignore
├── .env.railway           ← Template
└── Documentation/
    ├── DEPLOYMENT_GUIDE.md (this file)
    └── READY_FOR_RAILWAY.md
```

---

## Communication Between Frontend & Backend

### How They Communicate
1. **Frontend** (Vercel) makes API calls to **Backend** (Railway)
2. **CORS** allows cross-origin requests
3. All requests include Bearer token (JWT)

### CORS Configuration
In `backend/pulse/settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "https://yourapp.vercel.app",  # Frontend domain
]
```

This tells backend: "Allow requests from Vercel frontend"

### API Calls
Frontend uses:
```javascript
const API_URL = import.meta.env.VITE_API_URL
// In Vercel: https://yourapp-api.railway.app/api
// In local: http://localhost:8000/api

fetch(`${API_URL}/couples/letters/`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(letterData)
})
```

---

## Deployment Checklist

### Before First Deployment

**Backend (Railway):**
- [ ] `backend/requirements.txt` has all dependencies
- [ ] `backend/Dockerfile` is valid
- [ ] `backend/docker/entrypoint.sh` exists and is executable
- [ ] `railway.json` points to `backend/Dockerfile`
- [ ] `pulse/settings.py` has production settings
- [ ] No hardcoded secrets in code
- [ ] SECRET_KEY environment variable is set
- [ ] DATABASE_URL support via `dj-database-url`

**Frontend (Vercel):**
- [ ] `Frontend/package.json` has all deps
- [ ] `Frontend/vite.config.js` is configured
- [ ] `Frontend/vercel.json` exists
- [ ] `VITE_API_URL` environment variable set
- [ ] API calls use `VITE_API_URL`
- [ ] No hardcoded backend URLs in code

**GitHub:**
- [ ] All changes committed and pushed
- [ ] `.env` is in `.gitignore` (not committed)
- [ ] No secrets in repository

### After First Deployment

- [ ] Test frontend loads: `https://yourapp.vercel.app`
- [ ] Test backend API: `https://yourapp-api.railway.app/api/couples/me/`
- [ ] Test frontend talks to backend (login, letters, etc.)
- [ ] Check Railway logs for errors
- [ ] Check Vercel build logs
- [ ] Test authentication (JWT tokens)
- [ ] Test letter sending cross-frontend/backend

---

## Troubleshooting

### Frontend Can't Connect to Backend
**Symptom:** 404 errors, CORS errors in browser console

**Fix:**
1. Check `VITE_API_URL` in Vercel environment variables
2. Verify Railway backend URL is correct
3. Check `CORS_ALLOWED_ORIGINS` in Railway settings
4. Make sure backend is running: `GET https://[backend-url]/api/couples/me/`

### Build Fails on Railway
**Symptom:** Build error in Railway logs

**Fix:**
1. Check that `backend/requirements.txt` exists
2. Verify `backend/Dockerfile` path is correct
3. Check `railway.json` configuration

### Build Fails on Vercel
**Symptom:** Vercel build error

**Fix:**
1. Check "Root Directory" is set to `Frontend`
2. Verify `package.json` exists in `Frontend/`
3. Check build command: `npm run build`

### CORS Errors
**Symptom:** `Access to XMLHttpRequest blocked by CORS policy`

**Fix:**
1. Add Vercel domain to Railway's `CORS_ALLOWED_ORIGINS`
2. Include credentials in fetch: `credentials: 'include'`
3. Check backend is accessible: `curl https://[backend-url]/api/`

---

## Local Development vs Production

| Aspect | Local | Railway/Vercel |
|--------|-------|---|
| **Frontend URL** | http://localhost:5173 | https://yourapp.vercel.app |
| **Backend URL** | http://localhost:8000 | https://yourapp-api.railway.app |
| **API URL** | http://localhost:8000/api | https://yourapp-api.railway.app/api |
| **Database** | PostgreSQL (local) | PostgreSQL (Railway) |
| **Debug** | True | False |
| **Server** | Django runserver + npm dev | Gunicorn + Nginx (Vercel) |
| **Hot Reload** | Yes | No (redeploy needed) |

---

## Monitoring

### Railway Backend
1. Go to Railway dashboard
2. Click your project → Django service
3. View:
   - **Logs** — Real-time logs
   - **Metrics** — CPU, Memory usage
   - **Deployments** — Deployment history

### Vercel Frontend
1. Go to Vercel dashboard
2. Click your project
3. View:
   - **Deployments** — Deployment history
   - **Analytics** — Performance metrics
   - **Logs** — Build & runtime logs

---

## Custom Domains (Optional)

### Frontend Custom Domain (Vercel)
1. Project Settings → Domains
2. Add your domain (e.g., `app.yourdomain.com`)
3. Follow Vercel's DNS setup
4. SSL automatic

### Backend Custom Domain (Railway)
1. Railway project → Settings → Domains
2. Add your domain (e.g., `api.yourdomain.com`)
3. Follow Railway's DNS setup
4. SSL automatic

Then update Frontend `VITE_API_URL` to your custom backend domain.

---

## CI/CD Pipeline (Optional)

You can add GitHub Actions for:
- Run tests on push
- Deploy to staging on PR
- Auto-deploy to production on merge to main

Example `.github/workflows/deploy.yml`:
```yaml
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: cd backend && python -m pytest
      - run: cd Frontend && npm test
```

---

## Summary

**You now have a production-ready deployment setup:**

✓ **Backend** on Railway with PostgreSQL
✓ **Frontend** on Vercel with CDN
✓ **Communication** via REST API
✓ **Security** with CORS and JWT
✓ **Auto-deployment** on push to GitHub
✓ **Environment variables** configured

**Next steps:**
1. Push to GitHub: `git push origin main`
2. Deploy Backend to Railway (auto-deploys)
3. Deploy Frontend to Vercel (connect GitHub)
4. Set environment variables in both platforms
5. Test everything works together!

---

## Documentation Links

- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
- Django Deployment: https://docs.djangoproject.com/en/4.2/howto/deployment/
- Vite Guide: https://vitejs.dev/guide/
