# Backend Project Guidelines for AI Development

This document outlines the architecture, patterns, and best practices for developing the Project Romance backend with AI assistance.

---

## 📐 Architecture Overview

### Stack
- **Framework:** Django 4.2 + Django REST Framework (DRF)
- **Authentication:** JWT (djangorestframework-simplejwt)
- **Real-time:** Django Channels + WebSockets
- **Server:** Uvicorn (ASGI)
- **Database:** SQLite (dev), PostgreSQL (prod)

### Project Layout
```
backend/
├── pulse/                      # Main Django project config
├── accounts/                   # Authentication & user management
├── couples/                    # Couple relationship logic
├── chat/                       # Real-time messaging
├── plans/                      # Event/date planning
├── ai-usage/                   # AI development docs
└── manage.py
```

---

## 🎯 Core Design Principles

### 1. **Separation of Concerns**
Each Django app handles one domain:
- `accounts` → User registration, authentication, profiles
- `couples` → Couple relationship management
- `chat` → Messaging logic
- `plans` → Event planning

**Rule:** Don't mix business logic across apps.

### 2. **REST API Standards**
All endpoints follow RESTful conventions:
```
GET    /api/resource/              # List
POST   /api/resource/              # Create
GET    /api/resource/{id}/         # Retrieve
PATCH  /api/resource/{id}/         # Partial update
DELETE /api/resource/{id}/         # Delete
```

**Exception:** Action endpoints use POST:
```
POST   /api/resource/{id}/action/  # Perform action
```

### 3. **Async-First for Real-time**
- Use Django Channels for WebSockets
- Consumers should broadcast to groups
- Keep synchronous views for REST API

### 4. **Transaction Safety**
All multi-step operations use `@transaction.atomic()`:
```python
def save(self, *args, **kwargs):
    with transaction.atomic():
        self.clean()  # Validation
        return super().save(*args, **kwargs)
```

### 5. **Explicit Validation**
Models include `clean()` method for business logic validation:
```python
def clean(self):
    if self.user_a_id == self.user_b_id:
        raise ValidationError("Cannot couple with self")
```

---

## 🔑 Key Patterns

### Model Pattern
```python
from django.db import models, transaction
from django.core.exceptions import ValidationError

class MyModel(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=StatusChoices.choices)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def clean(self):
        # Business logic validation
        if self.status == 'invalid':
            raise ValidationError("Invalid status")
    
    def save(self, *args, **kwargs):
        with transaction.atomic():
            self.clean()
            return super().save(*args, **kwargs)
```

### Serializer Pattern
```python
from rest_framework import serializers

class MySerializer(serializers.ModelSerializer):
    class Meta:
        model = MyModel
        fields = ('id', 'user', 'status', 'created_at')
        read_only_fields = ('id', 'created_at')
```

### View Pattern
```python
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

class MyView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Retrieve logic
        return Response(data)
    
    def post(self, request):
        serializer = MySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)
```

### Consumer Pattern (WebSocket)
```python
from channels.generic.websocket import AsyncWebsocketConsumer
import json

class MyChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.couple_id = self.scope['url_route']['kwargs']['couple_id']
        self.group_name = f"couple_{self.couple_id}"
        
        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )
        await self.accept()
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        await self.channel_layer.group_send(
            self.group_name,
            {
                'type': 'chat.message',
                'message': data.get('message')
            }
        )
```

---

## 📋 Common Tasks

### Adding a New API Endpoint

1. **Define Model** (`app/models.py`):
```python
class MyModel(models.Model):
    # Fields with validation in clean()
    pass
```

2. **Create Serializer** (`app/serializers.py`):
```python
class MySerializer(serializers.ModelSerializer):
    class Meta:
        model = MyModel
        fields = ('id', 'field1', 'field2')
```

3. **Create View** (`app/views.py`):
```python
class MyView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        items = MyModel.objects.filter(user=request.user)
        serializer = MySerializer(items, many=True)
        return Response(serializer.data)
```

4. **Register URL** (`app/urls.py`):
```python
from django.urls import path
from . import views

urlpatterns = [
    path('my-resource/', views.MyView.as_view(), name='my-resource'),
]
```

5. **Include in Main URLs** (`pulse/urls.py`):
```python
path('api/app/', include('app.urls')),
```

### Adding a WebSocket Consumer

1. **Create Consumer** (`app/consumers.py`):
```python
class MyConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Setup
    async def receive(self, text_data):
        # Handle incoming message
```

2. **Add to Routing** (`pulse/routing.py`):
```python
websocket_urlpatterns = [
    path('ws/my-socket/', MyConsumer.as_asgi()),
]
```

3. **Include in ASGI** (`pulse/asgi.py`):
```python
from channels.routing import ProtocolTypeRouter, URLRouter
application = ProtocolTypeRouter({
    'websocket': URLRouter(websocket_urlpatterns),
})
```

### Adding Database Migration

```bash
# After model changes
python manage.py makemigrations app_name

# Review migration file in app/migrations/
# Apply migration
python manage.py migrate
```

---

## 🧪 Testing

### Structure
```
app/
├── tests.py              # Unit tests
├── test_models.py        # Model tests
├── test_views.py         # View tests
└── test_consumers.py     # Consumer tests
```

### Example Test
```python
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User

class MyTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='test',
            email='test@test.com',
            password='pass'
        )
    
    def test_endpoint(self):
        response = self.client.get('/api/resource/')
        self.assertEqual(response.status_code, 200)
```

### Run Tests
```bash
python manage.py test
python manage.py test app_name
python manage.py test app_name.tests.MyTestCase
```

---

## 🔐 Authentication & Permissions

### JWT Authentication
All protected endpoints require:
```
Authorization: Bearer <access_token>
```

### Permission Classes
```python
from rest_framework.permissions import IsAuthenticated, AllowAny

# Public endpoint
permission_classes = [AllowAny]

# Authenticated only
permission_classes = [IsAuthenticated]

# Custom permission
class IsCoupleMember(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return request.user in [obj.user_a, obj.user_b]
```

---

## 🚨 Error Handling

### Validation Errors
```python
from django.core.exceptions import ValidationError

try:
    obj.full_clean()
except ValidationError as e:
    return Response({'error': e.messages}, status=400)
```

### API Responses
```python
# Success
Response({'data': data}, status=200)

# Created
Response({'data': data}, status=201)

# Bad request
Response({'error': 'message'}, status=400)

# Unauthorized
Response({'error': 'Unauthorized'}, status=401)

# Not found
Response({'error': 'Not found'}, status=404)

# Server error
Response({'error': 'Internal error'}, status=500)
```

---

## 📊 Database Query Optimization

### Use select_related for ForeignKey
```python
# ❌ N+1 queries
couples = Couple.objects.all()
for couple in couples:
    print(couple.user_a.username)

# ✅ Optimized
couples = Couple.objects.select_related('user_a', 'user_b')
```

### Use prefetch_related for ManyToMany
```python
# ✅ Optimized
plans = Plan.objects.prefetch_related('tags')
```

### Use filter early
```python
# ✅ Better
qs = Couple.objects.filter(status='active').select_related('user_a')

# ❌ Worse
qs = Couple.objects.all()
qs = qs.filter(status='active')
```

---

## 🔄 Data Flow Examples

### Registration Flow
1. Frontend POST → `/api/accounts/register/`
2. `RegisterView.post()` validates via `RegisterSerializer`
3. `User` model's `create_user()` hashes password
4. Return JWT tokens (access + refresh)

### Couple Linking Flow
1. Frontend POST → `/api/couples/invite/`
2. `CoupleView` checks both users don't have active couples
3. `Couple.clean()` validates business logic
4. Transaction saves couple with status `PENDING`
5. WebSocket notifies user_b of invitation

### Chat Message Flow
1. Frontend sends via WebSocket
2. `ChatConsumer.receive()` processes message
3. `Message` model stores in database
4. Broadcast to group via `group_send()`
5. All connected clients receive in real-time

---

## 📝 Naming Conventions

### Models
- PascalCase: `Couple`, `ChatMessage`
- Relationships: descriptive names
  ```python
  user_a = models.ForeignKey(...)  # Better than sender
  user_b = models.ForeignKey(...)  # Better than receiver
  ```

### Views/Endpoints
- kebab-case URLs: `/api/couples/`, `/api/chat/`
- PascalCase classes: `CoupleView`, `ChatView`

### Serializers
- ModelName + "Serializer": `CoupleSerializer`, `UserSerializer`

### Consumers
- ModelName + "Consumer": `ChatConsumer`, `NotificationConsumer`

### Methods
- snake_case: `get_active_couple()`, `set_unlink_for()`
- Prefixes:
  - `get_` → retrieval
  - `set_` → mutation
  - `is_` → boolean checks
  - `has_` → existence checks

---

## 🚀 Performance Considerations

1. **Use `.only()` and `.defer()`** for large models
2. **Batch operations** with `.bulk_create()`
3. **Cache with Redis** for frequently accessed data
4. **Async tasks** for long operations (Celery)
5. **Database indexes** on frequently filtered fields

---

## 📚 References

- **Project Brief:** [CLAUDE_BACKEND_INTEGRATION.md](../CLAUDE_BACKEND_INTEGRATION.md)
- **API Documentation:** [FRONTEND_AUTH_API.md](../FRONTEND_AUTH_API.md)
- **Setup Instructions:** [SETUP.md](SETUP.md)

---

**Version:** 1.0  
**Last Updated:** March 2, 2026
