#!/bin/bash
set -e

echo "Running migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput --clear 2>/dev/null || true

echo "Creating superuser if not exists..."
python manage.py createsuperuser --no-input 2>/dev/null || true

echo "Starting Telegram polling..."
python manage.py telegram_polling &

echo "Starting server..."
exec "$@"
