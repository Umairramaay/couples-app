#!/bin/bash
# Backend entrypoint script for Docker

set -e

# Environment variables
DB_HOST=${DB_HOST:-db}
DB_PORT=${DB_PORT:-5432}
DB_USER=${DB_USER:-couples_user}
DJANGO_SUPERUSER_USERNAME=${DJANGO_SUPERUSER_USERNAME:-admin}
DJANGO_SUPERUSER_EMAIL=${DJANGO_SUPERUSER_EMAIL:-admin@example.com}
DJANGO_SUPERUSER_PASSWORD=${DJANGO_SUPERUSER_PASSWORD:-admin123}

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL at ${DB_HOST}:${DB_PORT}..."
while ! pg_isready -h ${DB_HOST} -U ${DB_USER} -p ${DB_PORT} 2>/dev/null; do
  echo "PostgreSQL not ready, waiting..."
  sleep 2
done
echo "✓ PostgreSQL is ready!"

# Run migrations
echo "Running database migrations..."
python manage.py migrate --noinput
echo "✓ Migrations completed!"

# Collect static files
echo "Collecting static files..."
python manage.py collectstatic --noinput
echo "✓ Static files collected!"

# Create superuser from environment variables
echo "Setting up superuser..."
python manage.py shell << END
from django.contrib.auth import get_user_model
User = get_user_model()
username = "${DJANGO_SUPERUSER_USERNAME}"
email = "${DJANGO_SUPERUSER_EMAIL}"
password = "${DJANGO_SUPERUSER_PASSWORD}"

if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username, email, password)
    print(f"✓ Created superuser: {username}")
else:
    print(f"✓ Superuser already exists: {username}")
END

# Execute the main command
echo "Starting application..."
exec "$@"
