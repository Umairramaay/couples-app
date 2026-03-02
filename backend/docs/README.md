# Project Romance - Backend API

A Django REST Framework + Django Channels application for real-time couple communication and relationship management.

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [API Endpoints](#api-endpoints)
- [WebSocket](#websocket)
- [Development](#development)
- [Database](#database)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Virtual environment (venv, virtualenv, or conda)
- Redis (for WebSocket layer, optional for local dev)

### Setup Instructions

#### 1. Create Virtual Environment
```bash
cd couples-app/backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

#### 2. Install Dependencies
```bash
pip install django==4.2.28
pip install djangorestframework
pip install djangorestframework-simplejwt
pip install django-cors-headers
pip install channels
pip install channels-redis
pip install uvicorn
pip install whitenoise
pip install daphne
```

**Or use requirements.txt (create one if needed):**
```bash
pip install -r requirements.txt
```

#### 3. Database Setup
```bash
python manage.py migrate
```

#### 4. Create Superuser (Optional, for Django admin)
```bash
python manage.py createsuperuser
```

#### 5. Run Development Server
```bash
# Using Uvicorn with ASGI (supports WebSockets)
uvicorn pulse.asgi:application --reload --host 0.0.0.0 --port 8000

# OR using Daphne
daphne -b 0.0.0.0 -p 8000 pulse.asgi:application
```

✅ Backend is now running at `http://localhost:8000`

---

## 🏗️ Architecture

### Project Structure
```
backend/
├── pulse/                    # Main Django project
│   ├── settings.py          # Configuration
│   ├── urls.py              # URL routing
│   ├── asgi.py              # ASGI config (WebSockets)
│   ├── routing.py           # WebSocket routing
│   └── wsgi.py              # WSGI config
├── accounts/                # User authentication
│   ├── models.py            # User model
│   ├── views.py             # Auth views (register, login)
│   ├── serializers.py       # DRF serializers
│   ├── urls.py              # Auth routes
│   └── migrations/
├── couples/                 # Couple relationship management
│   ├── models.py            # Couple model
│   ├── views.py             # Couple views
│   ├── serializers.py       # Couple serializers
│   ├── urls.py              # Couple routes
│   └── migrations/
├── chat/                    # Real-time messaging
│   ├── models.py            # Chat model
│   ├── consumers.py         # WebSocket consumers
│   ├── urls.py              # Chat routes
│   └── migrations/
├── plans/                   # Date/event planning
│   ├── models.py            # Plan model
│   ├── views.py             # Plan views
│   ├── urls.py              # Plan routes
│   └── migrations/
└── manage.py                # Django CLI
```

### Key Technologies
- **Framework:** Django 4.2
- **API:** Django REST Framework
- **Authentication:** JWT (SimpleJWT)
- **Real-time:** Django Channels + WebSockets
- **Async Server:** Uvicorn / Daphne
- **Database:** SQLite (dev), PostgreSQL (prod)

---

## 📡 API Endpoints

### Base URL
```
http://localhost:8000/api/
```

### Authentication Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/accounts/register/` | User registration |
| `POST` | `/accounts/login/` | User login (JWT) |
| `POST` | `/accounts/token/refresh/` | Refresh access token |
| `GET` | `/accounts/me/` | Get current user profile |
| `GET` | `/accounts/health/` | API health check |

**Full API Documentation:** See [FRONTEND_AUTH_API.md](FRONTEND_AUTH_API.md)

---

## 🔌 WebSocket

### Chat WebSocket Route
```
ws://localhost:8000/ws/chat/<couple_id>/
```

### Connection Example (JavaScript)
```javascript
const coupleId = 123;
const socket = new WebSocket(`ws://localhost:8000/ws/chat/${coupleId}/`);

socket.onopen = () => {
  console.log('Connected to chat');
  socket.send(JSON.stringify({ message: 'Hello!' }));
};

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Message:', data.message);
};

socket.onerror = (error) => {
  console.error('WebSocket error:', error);
};
```

### Message Format
**Send:**
```json
{
  "message": "Hello partner!"
}
```

**Receive:**
```json
{
  "message": "Hello partner!"
}
```

---

## 🛠️ Development

### Run Development Server
```bash
# With auto-reload
uvicorn pulse.asgi:application --reload --host 0.0.0.0 --port 8000
```

### Make Database Migrations
```bash
# Create migrations after model changes
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# View migration status
python manage.py showmigrations
```

### Access Django Admin
```
http://localhost:8000/admin/
```
Login with superuser credentials.

### Run Tests
```bash
python manage.py test

# Run specific app tests
python manage.py test accounts
python manage.py test couples
python manage.py test chat
python manage.py test plans
```

### Create Fixtures (Test Data)
```bash
# Dump data
python manage.py dumpdata > fixtures.json

# Load data
python manage.py loaddata fixtures.json
```

### Shell Access
```bash
python manage.py shell

# Example: Create a test user
from accounts.models import User
user = User.objects.create_user(
    username='testuser',
    email='test@example.com',
    password='securepass123'
)
```

---

## 🗄️ Database

### Models Overview

#### User (accounts)
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email address
- `password` - Hashed password
- `date_joined` - Registration timestamp

#### Couple (couples)
- `id` - Primary key
- `user_a` - First user (inviter)
- `user_b` - Second user (invitee)
- `status` - PENDING, ACTIVE, UNLINK_PENDING, ENDED
- `invited_by` - User who initiated
- `accepted_at` - When user_b accepted
- `unlink_requested_by_a_at` - When user_a requested unlink
- `unlink_requested_by_b_at` - When user_b requested unlink
- `ended_at` - When couple ended
- `created_at` - Creation timestamp

#### Chat (chat)
- `id` - Primary key
- `couple` - Foreign key to Couple
- `sender` - Foreign key to User
- `message` - Message content
- `created_at` - Message timestamp

#### Plan (plans)
- `id` - Primary key
- `couple` - Foreign key to Couple
- `title` - Plan title
- `description` - Plan details
- `date` - Scheduled date
- `created_at` - Creation timestamp

### SQLite (Development)
Database file: `db.sqlite3`

```bash
# Reset database (⚠️ Deletes all data)
rm db.sqlite3
python manage.py migrate
```

### PostgreSQL (Production)
Update `pulse/settings.py`:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'romance_db',
        'USER': 'postgres',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

Install psycopg2:
```bash
pip install psycopg2-binary
```

---

## 🚢 Deployment

### Environment Variables (.env)
```bash
DEBUG=False
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgresql://user:password@host:5432/dbname
CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

### Docker Deployment
See `docker-compose.yml`:
```bash
docker-compose up --build
```

### Gunicorn + Nginx (Production)
```bash
pip install gunicorn

# Run with Gunicorn
gunicorn pulse.wsgi:application --bind 0.0.0.0:8000 --workers 4
```

### Static Files
```bash
python manage.py collectstatic --noinput
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 8000
lsof -i :8000

# Kill it
kill -9 <PID>
```

### Database Locked Error
```bash
# Reset database
rm db.sqlite3
python manage.py migrate
```

### Import Errors
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt
```

### WebSocket Connection Refused
- Ensure Redis is running (if using Channels)
- Check if using ASGI server (uvicorn/daphne, not Django's runserver)
- Verify WebSocket URL format

### CORS Errors (Frontend)
Ensure `CORS_ALLOWED_ORIGINS` in settings.py includes frontend URL:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://yourdomain.com"
]
```

### JWT Token Expired
Frontend should use refresh token endpoint:
```
POST /api/accounts/token/refresh/
```

---

## 📚 Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Django Channels](https://channels.readthedocs.io/)
- [SimpleJWT](https://django-rest-framework-simplejwt.readthedocs.io/)

---

## 👥 Support

For issues or questions:
1. Check [TROUBLESHOOTING](#troubleshooting) section
2. Review [CLAUDE_BACKEND_INTEGRATION.md](CLAUDE_BACKEND_INTEGRATION.md)
3. Check [ai-usage/SETUP.md](ai-usage/SETUP.md) for AI development guidelines

---

**Last Updated:** March 2, 2026
