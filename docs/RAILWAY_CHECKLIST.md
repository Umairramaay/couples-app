# Railway Setup Checklist

## Before Deployment

- [ ] Read `RAILWAY_DEPLOYMENT.md` in couples-app folder
- [ ] Have a Railway account (https://railway.app)
- [ ] Have GitHub repository connected
- [ ] Generate a strong SECRET_KEY using Python

## Railway Dashboard Setup

### 1. Create Project
- [ ] New Project → GitHub Repo
- [ ] Select repository and branch
- [ ] Click Deploy

### 2. Add PostgreSQL Service
- [ ] Click "Add Service"
- [ ] Select PostgreSQL
- [ ] Railway automatically provisions database

### 3. Environment Variables (Set in Railway Dashboard)

**Critical Variables:**
```
DEBUG=False
SECRET_KEY=[your-generated-key]
ALLOWED_HOSTS=*.railway.app,*.up.railway.app,your-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com
```

**Optional:**
```
USE_REDIS=False
USE_CHANNELS=False
```

**Auto-provided (don't set manually):**
- `DATABASE_URL` (automatically provided)
- `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, `PGPORT`

### 4. First Deployment
- [ ] Push code to GitHub
- [ ] Railway auto-deploys on push
- [ ] Check deployment logs in dashboard
- [ ] Verify app is running

### 5. Post-Deployment
- [ ] [ ] Migrations run automatically in Procfile
- [ ] Create superuser for Django admin
- [ ] Test API endpoints
- [ ] Set up custom domain (optional)

## How It Works

### Database Configuration
- **Production (Railway):** Uses `DATABASE_URL` environment variable
- **Local (Development):** Falls back to `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`

### Static Files
- WhiteNoise middleware handles static files
- Automatic compression and gzip enabled
- No need for separate CDN

### Security Features (Auto-enabled in Production)
✓ SSL/TLS redirect
✓ Secure cookies
✓ CSRF protection
✓ XSS filter
✓ Content Security Policy

## Files Added

1. **`Procfile`** - Railway entrypoint for web service
2. **`railway.json`** - Railway deployment config
3. **`.railwayignore`** - Files to exclude from deployment
4. **`RAILWAY_DEPLOYMENT.md`** - Comprehensive deployment guide
5. **`.env.railway`** - Template for environment variables
6. **`pulse/settings.py`** - Updated with Railway support

## Troubleshooting

### Issue: Build fails
→ Check build logs in Railway dashboard

### Issue: Database connection error
→ Verify DATABASE_URL is set in environment variables

### Issue: CORS errors from frontend
→ Update CORS_ALLOWED_ORIGINS with your frontend domain

### Issue: Static files not loading
→ Already handled by WhiteNoise middleware

## Testing Locally First

Before deploying to Railway:

```bash
DEBUG=False python manage.py runserver
```

This will test production settings locally.

## Support

- Railway Docs: https://docs.railway.app
- Django Docs: https://docs.djangoproject.com
- This app's comprehensive guide: `RAILWAY_DEPLOYMENT.md`
