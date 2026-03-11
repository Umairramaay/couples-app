#!/bin/bash
set -e

echo "Running database migrations..."
python manage.py migrate

echo "Collecting static files..."
python manage.py collectstatic --noinput --clear || true

echo "Creating superuser if needed..."
python manage.py createsuperuser --no-input 2>/dev/null || true

echo "Starting Gunicorn..."
exec "$@"
