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

echo "==> Rebuilding and restarting frontend..."
$COMPOSE up -d --build --no-deps frontend

echo "==> Ensuring nginx is up..."
$COMPOSE up -d --no-deps nginx

echo "==> Deploy complete. Checking health..."
sleep 5
$COMPOSE ps
