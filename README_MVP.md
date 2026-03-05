# Couples Date Planning App - MVP Setup & Documentation

## 📋 Project Overview

A web application for couples to plan dates and share wishlists. Built with Django REST Framework (backend) and React/Vite (frontend).

### MVP Features (In Scope)
✅ User authentication (name, email, phone)  
✅ Invite partner via link  
✅ Solo usage (no couple required)  
✅ Personal wishlist  
✅ Shared wishlist (if partnered)  
✅ Discover predefined date ideas  
✅ Plan one active "Next Date"  
✅ View next planned date  

## 🚀 Quick Start

### Option 1: Local Development (Recommended for Development)

#### Prerequisites
- Python 3.11+
- PostgreSQL 12+
- Node.js 18+
- pip & npm

#### Setup

1. **Clone and Setup Backend**
```bash
cd couples-app/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

2. **Create `.env` File**
```bash
cd couples-app
cp .env.example .env
```

Edit `.env` with local settings:
```env
DEBUG=True
SECRET_KEY=dev-secret-key-change-in-production
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3
DJANGO_SUPERUSER_USERNAME=admin
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=admin123
```

3. **Run Migrations**
```bash
cd backend
python manage.py migrate
```

4. **Create Superuser**
```bash
python manage.py createsuperuser
# Or use: python manage.py shell
# from django.contrib.auth import get_user_model
# User = get_user_model()
# User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
```

5. **Start Backend**
```bash
python manage.py runserver 0.0.0.0:8000
```

6. **Start Frontend** (in another terminal)
```bash
cd Frontend
npm install
npm run dev
```

**Access:**
- API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin/
- Frontend: http://localhost:5173

---

### Option 2: Docker (For Production-Like Environment)

#### Prerequisites
- Docker & Docker Compose

#### Setup

1. **Create `.env` File**
```bash
cp .env.example .env
```

Edit `.env` with Docker settings:
```env
DEBUG=True
SECRET_KEY=dev-secret-key
DB_ENGINE=django.db.backends.postgresql
DB_NAME=couples_db
DB_USER=couples_user
DB_PASSWORD=couples_password_123
DB_HOST=db
DB_PORT=5432
DJANGO_SUPERUSER_USERNAME=admin
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=admin123
USE_REDIS=False
USE_CHANNELS=False
```

2. **Build & Start Services**
```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend
```

3. **Access Services**
- API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin/
- Frontend: http://localhost:5173

---

## 📁 Project Structure

```
couples-app/
├── .env                          # Environment variables (NOT in git)
├── .env.example                  # Example config template
├── docker-compose.yml            # Docker orchestration (MVP: DB, Backend, Frontend only)
├── README.md                      # This file
│
├── backend/                       # Django REST API
│   ├── Dockerfile               # Backend container definition
│   ├── requirements.txt          # Python dependencies
│   ├── manage.py
│   ├── db.sqlite3              # Local development database
│   │
│   ├── pulse/                   # Django project settings
│   │   ├── settings.py          # Config (reads from .env)
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   │
│   ├── accounts/                # User authentication app
│   │   ├── models.py            # Custom User model with phone
│   │   ├── views.py             # Registration, profile endpoints
│   │   ├── serializers.py       # User serialization
│   │   └── phone_validators.py  # 60+ country phone validation
│   │
│   ├── couples/                 # Couple relationship management
│   │   ├── models.py            # Couple model, invite lifecycle
│   │   ├── views.py             # Invite, accept, unlink endpoints
│   │   └── serializers.py
│   │
│   ├── plans/                   # Wishlists & planned dates
│   │   ├── models.py            # WishlistItem, PlannedDate models
│   │   ├── views.py             # CRUD with personal/couple scope
│   │   ├── serializers.py
│   │   ├── tests.py             # 17 comprehensive API tests
│   │   └── urls.py
│   │
│   └── docker/
│       └── entrypoint.sh        # Container startup script (migrations + superuser)
│
├── Frontend/                     # React + Vite
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── ...
│   └── index.html
│
└── docs/                         # Documentation
    ├── DOCKER_SETUP_MVP.md      # Detailed Docker guide
    ├── FRONTEND_COUPLE_LINKING_GUIDE.md
    ├── FRONTEND_WISHLIST_PLANNED_DATES_GUIDE.md
    └── ...
```

---

## 🔧 Key Configuration Files

### `.env` - Environment Variables
Controls database, debugging, and feature flags:
```env
# Django
DEBUG=True                          # Development mode
SECRET_KEY=change-me               # Django secret key
ENVIRONMENT=development

# Database
DB_ENGINE=django.db.backends.postgresql
DB_NAME=couples_db
DB_USER=couples_user
DB_PASSWORD=couples_password_123
DB_HOST=localhost                  # or 'db' in Docker
DB_PORT=5432

# Superuser (auto-created in Docker)
DJANGO_SUPERUSER_USERNAME=admin
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=admin123

# Optional Features (Disabled for MVP)
USE_REDIS=False
USE_CHANNELS=False

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### `settings.py` - Django Configuration
- Reads all credentials from `.env` (see above)
- Conditionally enables Redis/Channels if `USE_REDIS=True` and `USE_CHANNELS=True`
- Configured for JWT authentication
- CORS enabled for frontend

### `docker-compose.yml` - Services
**MVP includes only 3 services (Redis removed):**
1. **db** - PostgreSQL 16
2. **backend** - Django API
3. **frontend** - React UI

---

## 🗄️ Database Models

### User (accounts)
```
- username, email, password (built-in Django)
- country_code (e.g., "+1", "+44")
- phone_number (validated per country)
- created_at, updated_at
```

### Couple (couples)
```
- user_a, user_b (User FK)
- status (PENDING, ACTIVE, UNLINK_PENDING, ENDED)
- invited_by (User FK)
- expires_at (2-day invite expiry)
- created_at, updated_at

Constraints:
- One active couple per user
- Auto-expire invitations after 2 days
```

### WishlistItem (plans)
```
- scope (user / couple)
- user (FK, nullable - for personal items)
- couple (FK, nullable - for shared items)
- title, description
- status (active / planned / archived)
- created_by (User FK)
- shared_by (User FK, for couple shares)
- source_user (User FK, original creator)
```

### PlannedDate (plans)
```
- scope (user / couple)
- user, couple (FK - exactly one required)
- scheduled_at (datetime)
- location, note
- status (planned / completed / canceled)
- wishlist_item (FK, optional - can plan from wishlist)
- created_by (User FK)

Constraints:
- Only one "planned" status per user/couple at a time
- Cascade delete when couple dissolves
```

---

## 🔐 Authentication

Uses **JWT (JSON Web Tokens)** via Django REST Framework:

1. **Register**
   - POST `/api/accounts/register/`
   - Returns access & refresh tokens

2. **Login**
   - POST `/api/token/` with username/password
   - Returns access & refresh tokens

3. **Refresh Token**
   - POST `/api/token/refresh/`
   - Extends session

4. **Token Expiry**
   - Access: 60 minutes
   - Refresh: 7 days
   - Automatic rotation on refresh

---

## 📊 API Endpoints

### Authentication (`/api/accounts/`)
```
POST   /register/              - Register new user
POST   /token/                 - Login (get tokens)
POST   /token/refresh/         - Refresh access token
GET    /me/                    - Get current user profile
GET    /country-codes/         - Get supported country codes
```

### Couples (`/api/couples/`)
```
POST   /invite/                - Send couple invite (email/username)
GET    /pending-invites/       - Get pending invites
POST   /accept-invite/{id}/    - Accept invite
POST   /unlink-request/        - Request to unlink couple
POST   /confirm-unlink/        - Confirm unlink (both users)
```

### Wishlist (`/api/plans/wishlist/`)
```
GET    /                       - List all wishlist items (personal + couple)
POST   /                       - Create new item
PATCH  /{id}/                  - Update item
DELETE /{id}/                  - Delete item
GET    /personal/              - Personal items only
GET    /couple/                - Couple items only
```

### Planned Dates (`/api/plans/planned-dates/`)
```
GET    /                       - List all planned dates
POST   /                       - Create new planned date
PATCH  /{id}/                  - Update status/details
DELETE /{id}/                  - Delete planned date
GET    /current/               - Get active planned date (status=planned)
GET    /personal/              - Personal dates only
GET    /couple/                - Couple dates only
```

---

## ✅ Testing

Run all tests:
```bash
cd backend
python manage.py test plans --verbosity=2
```

**17 API tests included:**
- ✓ Create personal/couple wishlist items
- ✓ List personal/couple items
- ✓ Delete with ownership validation
- ✓ Create personal/couple planned dates
- ✓ Unique constraint enforcement (1 "planned" per user/couple)
- ✓ Status updates
- ✓ Error handling (403, 404, 400)

---

## 🐛 Troubleshooting

### Local Development

**Django won't start:**
```bash
# Check configuration
python manage.py check

# Ensure .env exists
ls -la .env

# Install missing packages
pip install -r requirements.txt
```

**Database error:**
```bash
# For SQLite (local dev)
rm db.sqlite3
python manage.py migrate

# For PostgreSQL (Docker)
docker-compose down -v
docker-compose up -d db
```

### Docker

**Container won't start:**
```bash
docker-compose logs backend
docker-compose logs db
```

**Port already in use:**
```bash
# Find process on port 8000
lsof -i :8000
kill -9 <PID>

# Or change port in docker-compose.yml
```

**Superuser not created:**
```bash
docker exec -it couples-backend python manage.py createsuperuser
```

---

## 📚 Frontend Implementation Guides

Two comprehensive guides available in `/docs`:

1. **FRONTEND_COUPLE_LINKING_GUIDE.md** - 14 sections
   - Invite workflow
   - Accept/unlink flows
   - Error handling
   - State management examples

2. **FRONTEND_WISHLIST_PLANNED_DATES_GUIDE.md** - 12 sections
   - Personal & couple wishlists
   - Planned dates workflow
   - Status transitions
   - UI mockups & examples

---

## 🚢 Deployment Checklist

For production deployment:

- [ ] Set `DEBUG=False` in `.env`
- [ ] Generate strong `SECRET_KEY`
- [ ] Use PostgreSQL (not SQLite)
- [ ] Enable HTTPS/SSL
- [ ] Configure `ALLOWED_HOSTS` with domain
- [ ] Use environment-specific secrets manager
- [ ] Set up backups for PostgreSQL
- [ ] Configure CDN for static files (optional)
- [ ] Enable rate limiting on API
- [ ] Set up monitoring/logging
- [ ] Configure email backend for notifications

---

## 📝 Notes

- **Redis & Channels** are optional (disabled by MVP default)
- **Phone validation** supports 60+ countries (format-based, not verification)
- **Couple linking** has 2-day invite expiry with auto-cleanup
- **Planned dates** unique constraint: only 1 active date (status="planned") per user/couple
- **Tests** verify all API behavior and edge cases

---

## 🔗 Useful Links

- Django Docs: https://docs.djangoproject.com/
- Django REST Framework: https://www.django-rest-framework.org/
- React/Vite: https://vitejs.dev/
- JWT Auth: https://github.com/jpadilla/django-rest-framework-simplejwt

---

## 📧 Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Review `.env` configuration
3. Check `/docs` folder for detailed guides
4. Review API tests in `backend/plans/tests.py` for usage examples
