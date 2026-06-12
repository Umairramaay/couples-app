#!/bin/bash
set -e

COMPOSE="docker compose --profile prod"

echo "==> Pulling latest changes..."
git pull origin main

echo "==> Rebuilding and restarting backend..."
$COMPOSE up -d --build --no-deps backend

echo "==> Running DB migrations..."
$COMPOSE exec backend python manage.py migrate --no-input

echo "==> Collecting static files..."
$COMPOSE exec backend python manage.py collectstatic --no-input

echo "==> Rebuilding and restarting frontend..."
$COMPOSE up -d --build --no-deps frontend

echo "==> Ensuring nginx is up..."
$COMPOSE up -d --no-deps nginx

echo "==> Deploy complete. Checking health..."
sleep 5
$COMPOSE ps
