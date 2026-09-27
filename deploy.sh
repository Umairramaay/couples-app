#!/bin/bash
set -e

COMPOSE="docker compose --profile prod"

echo "==> Fixing staticfiles volume ownership..."
docker run --rm -v couples-app_backend_static:/staticfiles alpine \
  chown -R 1000:1000 /staticfiles 2>/dev/null || true

echo "==> Ensuring database is up and healthy..."
$COMPOSE up -d --wait db

echo "==> Rebuilding and restarting backend..."
$COMPOSE up -d --build --no-deps backend

echo "==> Running DB migrations..."
$COMPOSE exec backend python manage.py migrate --no-input

echo "==> Pulling prebuilt frontend image..."
# Built in CI; never built on this box (the Vite build needs more RAM than EC2 has).
$COMPOSE pull frontend || echo "WARNING: pull failed, using the frontend image already on this host"

echo "==> Restarting frontend..."
$COMPOSE up -d --no-build --no-deps frontend

echo "==> Ensuring nginx is up..."
$COMPOSE up -d --no-deps nginx

echo "==> Deploy complete. Checking health..."
sleep 5
$COMPOSE ps
