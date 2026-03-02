# 🧪 Testing Guide - Docker Environment

Comprehensive guide for testing the Couples App in Docker containers with production-like environment.

## 📋 Table of Contents

- [Unit Testing](#unit-testing)
- [Integration Testing](#integration-testing)
- [End-to-End Testing](#end-to-end-testing)
- [Performance Testing](#performance-testing)
- [Security Testing](#security-testing)
- [Database Testing](#database-testing)
- [CI/CD Testing](#cicd-testing)

## 🧪 Unit Testing

### Backend Unit Tests

```bash
# Run all backend tests
make test

# Run specific test file
docker-compose exec backend pytest accounts/tests.py -v

# Run specific test class
docker-compose exec backend pytest accounts/tests.py::UserTestCase -v

# Run specific test method
docker-compose exec backend pytest accounts/tests.py::UserTestCase::test_user_creation -v

# Run with verbose output
docker-compose exec backend pytest -vv

# Run with coverage report
make test-coverage

# Run with markers
docker-compose exec backend pytest -m unit

# Run excluding certain markers
docker-compose exec backend pytest -m "not slow"
```

### Test Structure

Create tests in each app's `tests.py`:

```python
# backend/accounts/tests.py
from django.test import TestCase
from accounts.models import User

class UserTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
    
    def test_user_creation(self):
        self.assertEqual(self.user.username, 'testuser')
        self.assertTrue(self.user.check_password('testpass123'))
    
    def tearDown(self):
        self.user.delete()
```

### Test Database

Tests use the isolated `pulse_test` database:

```bash
# Connect to test database
docker-compose exec db psql -U pulse -d pulse_test

# View test tables
\dt

# Exit
\q
```

## 🔗 Integration Testing

### API Integration Tests

```bash
# Test API endpoints
docker-compose exec backend pytest --cov=accounts accounts/tests.py::APITestCase -v
```

Example integration test:

```python
# backend/accounts/tests.py
from rest_framework.test import APITestCase
from django.urls import reverse
from accounts.models import User

class APITestCase(APITestCase):
    def setUp(self):
        self.url = reverse('user-list')
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpass123'
        }
    
    def test_create_user_via_api(self):
        response = self.client.post(self.url, self.user_data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['username'], 'testuser')
    
    def test_authenticate_user(self):
        User.objects.create_user(**self.user_data)
        auth_data = {
            'username': 'testuser',
            'password': 'testpass123'
        }
        response = self.client.post(reverse('token'), auth_data)
        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)
```

### Database Integration Tests

```bash
# Test database transactions
docker-compose exec backend pytest accounts/tests.py::DatabaseTestCase -v --db-reset-sequences
```

### Cache Integration Tests

```python
# Test Redis integration
from django.core.cache import cache

class CacheTestCase(TestCase):
    def test_cache_set_get(self):
        cache.set('test_key', 'test_value', 300)
        self.assertEqual(cache.get('test_key'), 'test_value')
    
    def test_cache_delete(self):
        cache.set('test_key', 'test_value')
        cache.delete('test_key')
        self.assertIsNone(cache.get('test_key'))
```

## 🌐 End-to-End Testing

### Manual E2E Testing

```bash
# 1. Start all services
make dev

# 2. Test frontend
# Open http://localhost:5173
# - Can you log in?
# - Can you create a couple?
# - Can you send messages?
# - Do forms validate?

# 3. Test API
curl -X GET http://localhost:8000/api/users/
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 4. Test through Nginx proxy
curl -X GET http://localhost/api/users/
```

### Automated E2E Tests (Cypress/Playwright)

```bash
# Install Cypress in frontend
docker-compose exec frontend npm install --save-dev cypress

# Run Cypress tests
docker-compose exec frontend npx cypress run

# Run Playwright
docker-compose exec frontend npx playwright test
```

Example E2E test:

```javascript
// Frontend/cypress/e2e/auth.cy.js
describe('Authentication Flow', () => {
  it('should login successfully', () => {
    cy.visit('http://localhost:5173')
    cy.get('input[name="username"]').type('admin')
    cy.get('input[name="password"]').type('admin123')
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/dashboard')
  })
})
```

## ⚡ Performance Testing

### Load Testing with Locust

```bash
# Create locustfile.py in backend
cat > backend/locustfile.py << 'EOF'
from locust import HttpUser, task, between

class UserBehavior(HttpUser):
    wait_time = between(1, 3)
    
    @task
    def get_users(self):
        self.client.get("/api/users/")
    
    @task
    def create_message(self):
        self.client.post("/api/messages/", {
            "content": "Test message"
        })
EOF

# Install Locust
docker-compose exec backend pip install locust

# Run load test
docker-compose exec backend locust -f locustfile.py -u 100 -r 10 --headless -t 60s
```

### Memory Profiling

```bash
# Install memory_profiler
docker-compose exec backend pip install memory-profiler

# Run with profiling
docker-compose exec backend python -m memory_profiler script.py

# Profile specific function
@profile
def my_function():
    # Your code
    pass
```

### CPU Profiling

```bash
# Install profiling tools
docker-compose exec backend pip install py-spy

# Profile running process
docker-compose top backend  # Get PID
py-spy record -p <PID> -o profile.svg

# View profile
open profile.svg
```

### Response Time Monitoring

```bash
# Add timing to tests
docker-compose exec backend pytest --durations=10

# Check slow endpoints
docker-compose exec backend pytest -v --tb=short --slow-first
```

## 🔒 Security Testing

### OWASP Security Scanning

```bash
# Bandit - Security issue finder
docker-compose exec backend bandit -r . -ll

# Pylint - Code quality + security
docker-compose exec backend pylint **/*.py --disable=all --enable=security

# Safety - Dependency vulnerability scanner
docker-compose exec backend pip install safety
docker-compose exec backend safety check
```

### Dependency Vulnerability Scanning

```bash
# Scan with Trivy
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image couples-backend:latest

# Check npm packages
docker-compose exec frontend npm audit

# Fix vulnerabilities
docker-compose exec frontend npm audit fix
```

### SQL Injection Testing

```bash
# Test input validation
python -c "
import requests
payload = \"admin'; DROP TABLE users; --\"
requests.post('http://localhost:8000/api/users/', 
             data={'username': payload})
"

# Should be sanitized by Django ORM
```

### CORS Testing

```bash
# Test from different origin
curl -X GET http://localhost:8000/api/users/ \
  -H "Origin: http://malicious.com"

# Should reject if origin not in CORS_ALLOWED_ORIGINS
```

### Authentication Testing

```python
# Test token expiration
from datetime import timedelta
from rest_framework_simplejwt.tokens import RefreshToken

class AuthSecurityTests(TestCase):
    def test_token_expiration(self):
        token = RefreshToken.for_user(self.user)
        # Token should expire after configured time
        token.set_exp(lifetime=timedelta(seconds=1))
        time.sleep(2)
        with self.assertRaises(TokenError):
            token.decode()
```

## 🗄️ Database Testing

### Data Integrity Tests

```python
class DataIntegrityTests(TestCase):
    def test_cascade_delete(self):
        couple = Couple.objects.create(user1=self.user1, user2=self.user2)
        couple_id = couple.id
        
        self.user1.delete()
        
        self.assertFalse(Couple.objects.filter(id=couple_id).exists())
    
    def test_unique_constraint(self):
        Message.objects.create(sender=self.user1, content="Test")
        
        with self.assertRaises(IntegrityError):
            duplicate = Message.objects.create(
                id=1,  # Same ID
                sender=self.user1,
                content="Test"
            )
```

### Migration Tests

```bash
# Test migrations forward and backward
docker-compose exec backend python manage.py migrate --plan

# Test specific migration
docker-compose exec backend python manage.py migrate accounts 0001

# Test migration rollback
docker-compose exec backend python manage.py migrate accounts zero
docker-compose exec backend python manage.py migrate accounts
```

### Backup & Restore Testing

```bash
# Backup database
make db-backup

# Restore and verify
docker-compose exec -T db psql -U pulse -d pulse < backup.sql

# Verify data integrity
docker-compose exec db psql -U pulse -d pulse << EOF
SELECT COUNT(*) FROM accounts_user;
SELECT COUNT(*) FROM couples_couple;
EOF
```

## 🚀 CI/CD Testing

### GitHub Actions Testing

Tests run automatically on push/PR:

```bash
# View workflow
cat .github/workflows/docker-build.yml

# Run locally with act
act -j build-and-test
```

### Manual CI/CD Simulation

```bash
# Build images like CI/CD would
docker-compose -f docker-compose.yml -f docker-compose.test.yml build

# Run all tests
docker-compose -f docker-compose.yml -f docker-compose.test.yml up

# Check exit codes
echo $?  # Should be 0 for success
```

## 📊 Test Coverage

### Generate Coverage Report

```bash
# Run tests with coverage
make test-coverage

# View HTML report
open backend/htmlcov/index.html

# Check coverage percentage
docker-compose exec backend coverage report
```

### Coverage Thresholds

```bash
# Set minimum coverage requirement
docker-compose exec backend coverage report --fail-under=80
```

## ✅ Test Checklist

Before merging code:

- [ ] All unit tests pass
- [ ] Integration tests pass
- [ ] Database migrations work
- [ ] API endpoints respond correctly
- [ ] Frontend loads and functions
- [ ] No security vulnerabilities
- [ ] Code coverage > 80%
- [ ] No linting errors
- [ ] No console errors
- [ ] Performance acceptable

## 🐛 Debugging Failed Tests

### View Test Output

```bash
# Show full output
docker-compose exec backend pytest -vv

# Show print statements
docker-compose exec backend pytest -s

# Stop at first failure
docker-compose exec backend pytest -x

# Show local variables on failure
docker-compose exec backend pytest -l
```

### Database State During Tests

```bash
# Keep test database after tests
docker-compose exec backend pytest --keepdb

# Inspect test data
docker-compose exec db psql -U pulse -d pulse_test

# Query during test execution (add breakpoint in test)
import pdb; pdb.set_trace()
```

### Async Test Debugging

```python
# For WebSocket/async tests
import pytest

@pytest.mark.asyncio
async def test_websocket_message(self):
    # Async test code
    pass
```

## 📚 Testing Resources

- [Django Testing](https://docs.djangoproject.com/en/4.2/topics/testing/)
- [DRF Testing](https://www.django-rest-framework.org/api-guide/testing/)
- [Pytest Documentation](https://docs.pytest.org/)
- [Locust Documentation](https://docs.locust.io/)

## 🎯 Testing Best Practices

1. **Write tests first** (TDD approach)
2. **Test edge cases** not just happy path
3. **Use fixtures** for common setup
4. **Mock external services**
5. **Keep tests fast** (< 1 second each)
6. **Test at appropriate level** (unit, integration, E2E)
7. **Maintain test database** separately
8. **Document complex tests**

---

For additional help, see [DOCKER_SETUP.md](./DOCKER_SETUP.md) or contact your team lead.
