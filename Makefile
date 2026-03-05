.PHONY: help init dev build logs ps shell clean rebuild test

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
NC := \033[0m # No Color

help:
	@echo "$(BLUE)Couples App - Unified Docker Setup$(NC)"
	@echo ""
	@echo "Setup & Environment:"
	@echo "  make init              Copy .env.example to .env"
	@echo ""
	@echo "Development (via .env ENVIRONMENT=development):"
	@echo "  make dev               Start development environment (docker-compose up -d)"
	@echo "  make build             Rebuild all images"
	@echo "  make down              Stop all containers"
	@echo ""
	@echo "Production (via .env.production.example):"
	@echo "  Edit .env to ENVIRONMENT=production, then use 'make dev' with prod .env"
	@echo ""
	@echo "Utilities:"
	@echo "  make logs              View all service logs"
	@echo "  make logs-backend      View backend logs only"
	@echo "  make logs-frontend     View frontend logs only"
	@echo "  make logs-db           View database logs only"
	@echo "  make ps                Show running containers"
	@echo "  make shell-backend     Shell into backend container"
	@echo "  make shell-frontend    Shell into frontend container"
	@echo "  make db-shell          Connect to PostgreSQL database"
	@echo "  make clean             Remove containers, volumes, and images"
	@echo "  make rebuild           Full rebuild (clean + build)"
	@echo ""
	@echo "Note: All configuration comes from .env file"
	@echo "      Control environment via ENVIRONMENT variable"
	@echo ""

init:
	@echo "$(BLUE)Initializing environment...$(NC)"
	@cp -n .env.example .env || echo "$(GREEN).env already exists$(NC)"
	@echo "$(GREEN)Setup complete! Run 'make dev' to start$(NC)"

# Main targets
dev:
	@echo "$(BLUE)Starting services with docker-compose...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)✓ Services started$(NC)"
	@echo ""
	@echo "Frontend: http://localhost:5173"
	@echo "Backend:  http://localhost:8000"
	@echo "Admin:    http://localhost:8000/admin"
	@echo ""

down:
	@echo "$(BLUE)Stopping all services...$(NC)"
	docker-compose down
	@echo "$(GREEN)✓ All services stopped$(NC)"

build:
	@echo "$(BLUE)Building images...$(NC)"
	docker-compose build
	@echo "$(GREEN)✓ Build complete$(NC)"

# Logging
logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

logs-db:
	docker-compose logs -f db

# Container access
ps:
	docker-compose ps

shell-backend:
	docker-compose exec backend /bin/bash

shell-frontend:
	docker-compose exec frontend /bin/sh

db-shell:
	docker-compose exec db psql -U $${DB_USER:-couples_user} -d $${DB_NAME:-couples_db}

# Cleanup
clean:
	@echo "$(BLUE)Cleaning up containers, volumes, and images...$(NC)"
	docker-compose down -v
	docker rmi couples-app-backend couples-app-frontend 2>/dev/null || true
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

rebuild: clean build dev
	@echo "$(GREEN)✓ Full rebuild and restart complete$(NC)"

test-coverage:
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	docker-compose exec backend pytest --cov=. --cov-report=html --cov-report=term
	@echo "$(GREEN)Coverage report: backend/htmlcov/index.html$(NC)"

# Logging targets
logs:
	@docker-compose logs -f

logs-backend:
	@docker-compose logs -f backend

logs-frontend:
	@docker-compose logs -f frontend

logs-db:
	@docker-compose logs -f db

logs-redis:
	@docker-compose logs -f redis

logs-nginx:
	@docker-compose logs -f nginx

ps:
	@docker-compose ps

# Shell/CLI targets
shell-backend:
	@docker-compose exec backend bash

shell-frontend:
	@docker-compose exec frontend bash

shell-db:
	@docker-compose exec db psql -U pulse -d pulse

redis-cli:
	@docker-compose exec redis redis-cli -a redispass

# Database targets
db-migrate:
	@docker-compose exec backend python manage.py migrate

db-makemigrations:
	@docker-compose exec backend python manage.py makemigrations

db-createsuperuser:
	@docker-compose exec backend python manage.py createsuperuser

db-backup:
	@echo "$(BLUE)Backing up database...$(NC)"
	@mkdir -p backups
	@docker-compose exec db pg_dump -U pulse -d pulse > backups/pulse_$(shell date +%Y%m%d_%H%M%S).sql
	@echo "$(GREEN)Database backed up$(NC)"

db-restore:
	@echo "$(BLUE)Restoring database...$(NC)"
	@if [ -z "$(FILE)" ]; then \
		echo "Usage: make db-restore FILE=backups/pulse_*.sql"; \
	else \
		docker-compose exec -T db psql -U pulse -d pulse < $(FILE); \
		echo "$(GREEN)Database restored$(NC)"; \
	fi

# Utility targets
clean:
	@echo "$(BLUE)Cleaning up containers and volumes...$(NC)"
	@docker-compose down -v
	@echo "$(GREEN)Cleanup complete$(NC)"

rebuild:
	@echo "$(BLUE)Rebuilding all images...$(NC)"
	@docker-compose down -v
	@docker-compose build --no-cache
	@docker-compose up -d
	@echo "$(GREEN)Rebuild complete$(NC)"

# Health check
health:
	@echo "$(BLUE)Checking service health...$(NC)"
	@docker-compose ps
	@echo ""
	@echo "$(BLUE)Service Status:$(NC)"
	@docker-compose exec -T backend curl -s http://localhost:8000/health/ || echo "Backend: DOWN"
	@docker-compose exec -T redis redis-cli -a redispass ping || echo "Redis: DOWN"
	@docker-compose exec -T db pg_isready -U pulse || echo "Database: DOWN"

# Docker cleanup
docker-clean:
	@echo "$(BLUE)Cleaning up Docker system...$(NC)"
	docker system prune -f
	@echo "$(GREEN)Docker system cleaned$(NC)"

# Environment info
info:
	@echo "$(BLUE)Environment Information$(NC)"
	@echo "Docker version:"
	@docker --version
	@echo ""
	@echo "Docker Compose version:"
	@docker-compose --version
	@echo ""
	@echo "Running containers:"
	@docker-compose ps

.DEFAULT_GOAL := help
