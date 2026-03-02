# Backend Setup Guide for AI Development

Complete step-by-step guide to set up the Project Romance backend for development with AI assistance.

---

## 🎯 Objectives

- ✅ Set up Python virtual environment
- ✅ Install all dependencies
- ✅ Configure Django database
- ✅ Run development server
- ✅ Test API endpoints
- ✅ Prepare for WebSocket development

---

## 📦 Prerequisites

### System Requirements
- **OS:** macOS, Linux, or Windows
- **Python:** 3.10 or higher
- **pip:** Installed with Python
- **Virtual Environment Tool:** venv (built-in) or conda

### Check Versions
```bash
python --version
pip --version
```

---

## 🚀 Step-by-Step Setup

### Step 1: Navigate to Backend Directory
```bash
cd couples-app/backend
```

### Step 2: Create Virtual Environment

**Option A: Using venv (Built-in)**
```bash
python -m venv venv
```

**Option B: Using conda**
```bash
conda create -n romance python=3.10
```

### Step 3: Activate Virtual Environment

**macOS/Linux (venv):**
```bash
source venv/bin/activate
```

**Windows (venv):**
```bash
venv\Scripts\activate
```

**conda:**
```bash
conda activate romance
```

✅ You should see `(venv)` or `(romance)` prefix in your terminal.

### Step 4: Upgrade pip
```bash
pip install --upgrade pip
```

### Step 5: Install Dependencies

**Option A: Install packages individually**
```bash
# Django & REST Framework
pip install django==4.2.28
pip install djangorestframework==3.14.0
pip install djangorestframework-simplejwt==5.3.2

# CORS
pip install django-cors-headers==4.3.1

# Real-time (WebSockets)
pip install channels==4.0.0
pip install channels-redis==4.1.0

# Server
pip install uvicorn==0.27.0
pip install daphne==4.0.0

# Utils
pip install whitenoise==6.6.0
```

**Option B: Create and use requirements.txt**

Create `requirements.txt`:
```
django==4.2.28
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.2
django-cors-headers==4.3.1
channels==4.0.0
channels-redis==4.1.0
uvicorn==0.27.0
daphne==4.0.0
whitenoise==6.6.0
```

Then install:
```bash
pip install -r requirements.txt
```

### Step 6: Verify Installation
```bash
pip list
```

You should see all installed packages listed.

### Step 7: Initialize Database

**Create migrations:**
```bash
python manage.py makemigrations
```

**Apply migrations:**
```bash
python manage.py migrate
```

Expected output:
```
Operations to perform:
  Apply all migrations: admin, auth, channels, chat, contenttypes, couples, sessions, accounts, plans
Running migrations:
  Applying ... OK
  ...
```

### Step 8: Create Superuser (Optional)

For accessing Django admin panel:
```bash
python manage.py createsuperuser
```

Follow prompts to set username, email, and password.

### Step 9: Verify Django Project
```bash
python manage.py check
```

Expected output:
```
System check identified no issues (0 silenced).
```

---

## 🎬 Running the Development Server

### Start with Uvicorn (Recommended)
```bash
uvicorn pulse.asgi:application --reload --host 0.0.0.0 --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started server process [12345]
INFO:     Waiting for application startup.
```

✅ Backend is running at `http://localhost:8000`

### Alternative: Daphne
```bash
daphne -b 0.0.0.0 -p 8000 pulse.asgi:application
```

### Stop Server
Press `CTRL+C` in terminal.

---

## 🧪 Testing Setup

### Test API Health Check
```bash
curl http://localhost:8000/api/accounts/health/
```

Expected response:
```json
{"ok": true}
```

### Test User Registration
```bash
curl -X POST http://localhost:8000/api/accounts/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "securePass123"
  }'
```

Expected response (201 Created):
```json
{
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "date_joined": "2026-03-02T10:00:00Z"
  },
  "access": "eyJhbGciOiJIUzI1NiIs...",
  "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Test User Login
```bash
curl -X POST http://localhost:8000/api/accounts/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "securePass123"
  }'
```

Expected response:
```json
{
  "access": "eyJhbGciOiJIUzI1NiIs...",
  "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Access Django Admin
1. Ensure superuser is created (Step 8)
2. Navigate to `http://localhost:8000/admin/`
3. Login with superuser credentials
4. View user accounts, couples, etc.

---

## 📁 Project Structure After Setup

```
backend/
├── venv/                          # Virtual environment
├── pulse/
│   ├── settings.py               # Configuration
│   ├── urls.py                   # Main URL routing
│   ├── asgi.py                   # ASGI config
│   ├── routing.py                # WebSocket routing
│   └── wsgi.py                   # WSGI config
├── accounts/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── urls.py
│   └── migrations/
├── couples/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── urls.py
│   └── migrations/
├── chat/
│   ├── models.py
│   ├── consumers.py
│   ├── urls.py
│   └── migrations/
├── plans/
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   └── migrations/
├── db.sqlite3                    # Database (created after migrate)
├── manage.py
├── requirements.txt
└── ai-usage/
    ├── PROJECT_GUIDELINES.md
    └── SETUP.md
```

---

## 🔧 Common Development Commands

### Database Management
```bash
# Create new migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Show migration status
python manage.py showmigrations

# Create sample data
python manage.py shell
```

### Testing
```bash
# Run all tests
python manage.py test

# Run specific app tests
python manage.py test accounts
python manage.py test couples

# Run with verbose output
python manage.py test --verbosity=2
```

### Django Shell
```bash
python manage.py shell

# Create test user
from accounts.models import User
user = User.objects.create_user(
    username='alice',
    email='alice@example.com',
    password='testpass123'
)

# Query users
User.objects.all()

# Exit shell
exit()
```

### Freeze Dependencies
```bash
# Update requirements.txt with exact versions
pip freeze > requirements.txt
```

---

## 🐛 Troubleshooting Setup

### Issue: "command not found: python"
**Solution:**
```bash
# Try python3
python3 --version
alias python=python3
```

### Issue: "venv: command not found"
**Solution:**
```bash
# Use python3 -m venv
python3 -m venv venv
```

### Issue: "ModuleNotFoundError: No module named 'django'"
**Solution:**
```bash
# Ensure virtual environment is activated
source venv/bin/activate
pip install -r requirements.txt
```

### Issue: "Error: Unable to create database"
**Solution:**
```bash
# Remove old database and remigrate
rm db.sqlite3
python manage.py migrate
```

### Issue: "Port 8000 already in use"
**Solution:**
```bash
# Find process using port 8000
lsof -i :8000

# Kill process
kill -9 <PID>

# Or use different port
uvicorn pulse.asgi:application --port 8001
```

### Issue: "Connection refused" for WebSocket
**Solution:**
- Ensure using ASGI server (uvicorn/daphne), not Django's runserver
- Check WebSocket URL format: `ws://localhost:8000/ws/chat/<couple_id>/`
- Install Redis if using channels-redis

---

## 📝 Environment Variables (.env)

Create `.env` file in backend directory:
```bash
DEBUG=True
SECRET_KEY=django-insecure-xxx
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Install python-decouple to load .env:
```bash
pip install python-decouple
```

Update `settings.py`:
```python
from decouple import config
DEBUG = config('DEBUG', default=True, cast=bool)
SECRET_KEY = config('SECRET_KEY')
```

---

## ✅ Setup Verification Checklist

- [ ] Python 3.10+ installed
- [ ] Virtual environment created and activated
- [ ] Dependencies installed (pip list shows all packages)
- [ ] `python manage.py check` passes
- [ ] Database migrated (db.sqlite3 exists)
- [ ] Development server starts without errors
- [ ] Health check endpoint returns `{"ok": true}`
- [ ] User registration works via curl/Postman
- [ ] User login works and returns JWT tokens
- [ ] Django admin accessible at `/admin/`
- [ ] Superuser created (optional but recommended)

---

## 🎓 Next Steps

After successful setup:

1. **Review Architecture:** Read [PROJECT_GUIDELINES.md](PROJECT_GUIDELINES.md)
2. **Understand API:** Read [FRONTEND_AUTH_API.md](../FRONTEND_AUTH_API.md)
3. **Explore Code:** Review models in `accounts/`, `couples/`, `chat/`
4. **Start Development:** Add new endpoints or features
5. **Run Tests:** `python manage.py test`

---

## 📚 Additional Resources

- **Django Docs:** https://docs.djangoproject.com/
- **DRF Docs:** https://www.django-rest-framework.org/
- **Channels Docs:** https://channels.readthedocs.io/
- **Project Brief:** [CLAUDE_BACKEND_INTEGRATION.md](../CLAUDE_BACKEND_INTEGRATION.md)

---

## 💡 Tips for AI Development

1. **Always activate venv** before running commands
2. **Use `python manage.py shell`** to test model logic
3. **Read error messages carefully** - they're usually helpful
4. **Use `--verbosity=2`** flag for detailed command output
5. **Test endpoints** with curl/Postman before implementing frontend
6. **Keep migrations clean** - one change per migration file
7. **Run tests frequently** to catch bugs early

---

**Version:** 1.0  
**Last Updated:** March 2, 2026  
**Ready to Code:** ✅
