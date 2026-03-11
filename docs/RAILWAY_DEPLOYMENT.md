# Railway Deployment Guide

## Overview

This guide explains how to deploy the Couples App backend to Railway. Railway provides PostgreSQL databases and hosting with automatic environment variables.

## Prerequisites

- Railway account (https://railway.app)
- GitHub repository with this code
- Railway CLI (optional, but helpful)

## Step 1: Create a New Project on Railway

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click "Create New Project"
3. Select "GitHub Repo" and authorize Railway to access your repositories
4. Select your repository and branch
5. Click "Deploy"

## Step 2: Add PostgreSQL Database

1. In your Railway project, click "Add Service"
2. Select "PostgreSQL"
3. Railway will automatically provision a PostgreSQL database
4. The database credentials will be available as environment variables

## Step 3: Configure Environment Variables

Railway automatically provides these PostgreSQL variables:

```
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]
PGUSER=postgres
POSTGRES_PASSWORD=[password]
PGDATABASE=[database_name]
PGHOST=[private_domain]
PGPORT=5432
```

Add these additional environment variables in Railway dashboard:

```
DEBUG=False
SECRET_KEY=[generate-a-strong-key]
ALLOWED_HOSTS=*.railway.app,*.up.railway.app,[your-custom-domain]
CORS_ALLOWED_ORIGINS=https://[your-frontend-domain],https://[another-frontend-domain]
USE_REDIS=False
USE_CHANNELS=False
```

### Generate a Strong SECRET_KEY

Run this in Python:
```python
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())
```

Then copy this key and paste it in Railway's SECRET_KEY environment variable.

## Step 4: Configure Build Settings

Railway should automatically detect the Python project. If not:

1. Go to Settings → Plan Type
2. Ensure it's set to a paid plan or use the free trial
3. Railway will use the Dockerfile if it exists, otherwise it uses buildpack detection

The `Procfile` specifies the start command:
```
web: cd backend && python manage.py migrate && gunicorn pulse.wsgi:application --bind 0.0.0.0:$PORT --workers 4 --worker-class sync --timeout 60
```

## Step 5: First Deployment

1. Push your code to the connected GitHub branch
2. Railway will automatically trigger a deployment
3. Monitor the build logs in Railway dashboard
4. Once deployed, your API will be available at: `https://[project-id].railway.app`

## Step 6: Run Migrations

Migrations run automatically via the `Procfile`, but you can also run them manually:

1. In Railway dashboard, go to your Django service
2. Click the terminal icon
3. Run: `python manage.py migrate`

## Step 7: Create a Superuser

To access Django admin:

1. In Railway dashboard terminal:
   ```
   python manage.py createsuperuser
   ```
2. Access admin at: `https://[your-domain]/admin/`

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `DEBUG` | Enable debug mode (set to False in production) | `False` |
| `SECRET_KEY` | Django secret key (keep this SECRET!) | `django-insecure-...` |
| `ALLOWED_HOSTS` | Allowed host domains | `*.railway.app,example.com` |
| `CORS_ALLOWED_ORIGINS` | Frontend domains for CORS | `https://frontend.railway.app` |
| `DATABASE_URL` | PostgreSQL connection string (auto-provided) | `postgresql://...` |
| `USE_REDIS` | Enable Redis (optional) | `False` |
| `USE_CHANNELS` | Enable WebSockets (optional) | `False` |

## Database Configuration

The application uses **`dj-database-url`** to parse the Railway-provided `DATABASE_URL`.

When `DATABASE_URL` is set, the app uses it. Otherwise, it falls back to individual variables:
- `DB_HOST`: Database hostname
- `DB_PORT`: Database port
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password

## Production Security Features Enabled

When `DEBUG=False`:

✓ SSL/TLS redirect (all traffic forced to HTTPS)
✓ Secure cookies (HTTPOnly, Secure, SameSite)
✓ CSRF cookie security
✓ XSS filter enabled
✓ Content Security Policy headers
✓ Static files served with WhiteNoise (gzip + compression)

## Monitoring & Logs

1. Go to Railway project dashboard
2. Click on your Django service
3. View logs in real-time
4. Set up alerts for failures

## Custom Domain Setup

1. In Railway project settings
2. Go to Domains
3. Add your custom domain
4. Follow Railway's DNS configuration instructions

## Troubleshooting

### Build Failures

Check build logs:
1. Railway dashboard → Your service → Build logs
2. Common issues:
   - Missing `requirements.txt`
   - Environment variables not set
   - Port not properly exposed

### Database Connection Issues

Verify:
- ✓ PostgreSQL service is running
- ✓ `DATABASE_URL` is set correctly
- ✓ Network access is allowed

### Static Files Not Loading

Ensure:
- ✓ WhiteNoise middleware is enabled (it is by default)
- ✓ STATICFILES_STORAGE is set to CompressedManifestStaticFilesStorage
- ✓ Run `python manage.py collectstatic`

### CORS Errors

Update `CORS_ALLOWED_ORIGINS` environment variable with your frontend domain.

## Advanced: Using Railway CLI

Install Railway CLI:
```bash
npm i -g @railway/cli
```

Login and link project:
```bash
railway login
railway link [project-id]
```

View logs:
```bash
railway logs
```

View environment:
```bash
railway variables
```

## Rollback & Deployment History

1. Go to Deployments tab
2. View all deployment history
3. Click "Redeploy" on a previous version to rollback

## Cost Optimization

- Railway offers 5 GB of PostgreSQL storage free tier
- Monitor CPU/Memory usage in the dashboard
- Adjust worker count in Procfile if needed

## Support & Documentation

- Railway Docs: https://docs.railway.app
- Django Deployment: https://docs.djangoproject.com/en/4.2/howto/deployment/
- This project: Check README.md for local development
