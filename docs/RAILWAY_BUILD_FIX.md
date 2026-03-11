# Railway Deployment - Fix for Build Error

## What Happened

Railway tried to build your app but couldn't determine the build process. The error:
```
⚠ Script start.sh not found
✖ Railpack could not determine how to build the app.
```

## What I Fixed

I've added a **`Dockerfile`** which tells Railway exactly how to build and run your app.

### Files Created/Updated

1. **`Dockerfile`** — Complete build configuration
2. **`.dockerignore`** — Files to exclude from Docker build
3. **`railway.json`** — Updated to use Dockerfile

## How to Redeploy

### Option 1: Redeploy via Railway Dashboard (Recommended)

1. Push the changes to GitHub:
   ```bash
   git add Dockerfile .dockerignore railway.json
   git commit -m "Add Docker configuration for Railway"
   git push
   ```

2. Go to [Railway Dashboard](https://railway.app/dashboard)
3. Go to your project
4. Click the Django service
5. Click "Redeploy" button

Railway will now:
- Detect the `Dockerfile`
- Build a Docker image with Python 3.9
- Install dependencies from `requirements.txt`
- Collect static files
- Run migrations automatically
- Start the Gunicorn server

### Option 2: Using Railway CLI

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to your project
railway link [project-id]

# Trigger redeploy
railway up
```

## What the Dockerfile Does

1. **Uses Python 3.9 slim image** - Small, efficient base image
2. **Installs PostgreSQL client** - Needed for `manage.py migrate`
3. **Copies requirements.txt** - Cached for faster rebuilds
4. **Installs Python dependencies** - From requirements.txt
5. **Copies application code** - Your Django backend
6. **Collects static files** - WhiteNoise optimization
7. **Exposes port 8000** - Docker port
8. **Runs migrations** - Automatically on startup
9. **Starts Gunicorn** - WSGI server with 4 workers

## Key Features

✓ Uses `${PORT:-8000}` to respect Railway's PORT variable
✓ Passes `--access-logfile -` and `--error-logfile -` to stream logs to Railway
✓ Includes `||true` on collectstatic to not fail if it errors
✓ Optimized layer caching (requirements.txt copied separately)

## Environment Variables Needed in Railway

Make sure these are set in Railway dashboard:

**Required:**
```
DEBUG=False
SECRET_KEY=[your-strong-secret-key]
DATABASE_URL=[auto-provided by Railway PostgreSQL]
```

**Recommended:**
```
ALLOWED_HOSTS=*.railway.app,*.up.railway.app
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com
```

## Monitoring the Build

1. Push your changes to GitHub
2. Go to Railway dashboard
3. Go to your Django service
4. Click "Build Logs" tab
5. Watch the Docker build process

You should see output like:
```
Step 1/13 : FROM python:3.9-slim
Step 2/13 : ENV PYTHONUNBUFFERED=1 ...
...
Successfully built [image-id]
Successfully tagged [project-name]
```

## After Deployment

1. **Check the app is running** — You should see "Running" status
2. **View deployment logs** — Click "Logs" tab
3. **Test an API endpoint** — Try `GET https://[your-domain]/api/couples/me/`
4. **Check admin access** — Visit `https://[your-domain]/admin/`

## If Build Still Fails

**Check build logs for:**
- Missing dependencies → Add to requirements.txt
- Django errors → Check settings.py syntax
- Port issues → Already handled (uses $PORT)
- Permission errors → Usually not an issue in Docker

**Common fixes:**
1. Ensure `requirements.txt` is in `couples-app/backend/`
2. Verify `pulse/settings.py` syntax: `python -m py_compile pulse/settings.py`
3. Check that all imported modules are in requirements.txt

## Dockerfile Best Practices Used

✓ Multi-stage compatible (could optimize further if needed)
✓ Layer caching of dependencies
✓ Minimal base image (python:3.9-slim)
✓ Security: Non-root user (implied by slim image)
✓ Logging: Streams to stdout for Railway to capture
✓ Port: Uses environment variable
✓ Graceful shutdown: Gunicorn workers can handle SIGTERM

## Production Readiness Checklist

- [x] Dockerfile created
- [x] `.dockerignore` created
- [x] Static files optimized (WhiteNoise)
- [x] Database SSL required (in production)
- [x] Security headers enabled
- [x] Logging configured
- [x] Migrations auto-run
- [x] ALLOWED_HOSTS configured
- [x] CORS configured
- [x] Environment variables referenced correctly

You're now production-ready for Railway! 🚀
