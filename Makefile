.PHONY: help build up down logs clean test dev prod

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
NC := \033[0m # No Color

help:
	@echo "$(BLUE)Couples App - Docker Commands$(NC)"
	@echo ""
	@echo "Setup:"
	@echo "  make init              Initialize environment and setup"
	@echo ""
	@echo "Development:"
	@echo "  make dev               Start development environment"
	@echo "  make dev-build         Rebuild all images for development"
	@echo "  make dev-down          Stop development environment"
	@echo ""
	@echo "Production:"
	@echo "  make prod              Start production environment"
	@echo "  make prod-build        Rebuild all images for production"
	@echo "  make prod-down         Stop production environment"
	@echo ""
	@echo "Testing:"
	@echo "  make test              Run tests"
	@echo "  make test-backend      Run backend tests only"
	@echo "  make test-frontend     Run frontend tests only"
	@echo ""
	@echo "Utilities:"
	@echo "  make logs              View all service logs"
	@echo "  make logs-backend      View backend logs"
	@echo "  make logs-frontend     View frontend logs"
	@echo "  make logs-db           View database logs"
	@echo "  make ps                Show running containers"
	@echo "  make shell-backend     Shell into backend container"
	@echo "  make shell-frontend    Shell into frontend container"
	@echo "  make shell-db          Connect to PostgreSQL"
	@echo "  make redis-cli         Connect to Redis"
	@echo "  make clean             Remove all containers and volumes"
	@echo "  make rebuild           Rebuild all images from scratch"
	@echo ""

init:
	@echo "$(BLUE)Initializing environment...$(NC)"
	@chmod +x docker/entrypoint.sh docker/frontend-entrypoint.sh
	@cp -n .env.example .env.docker || echo "$(GREEN).env.docker already exists$(NC)"
	@echo "$(GREEN)Setup complete! Run 'make dev' to start$(NC)"

# Development targets
dev:
	@echo "$(BLUE)Starting development environment...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)Development environment started$(NC)"
	@echo "Frontend: http://localhost:5173"
	@echo "Backend: http://localhost:8000"
	@echo "Admin: http://localhost:8000/admin (admin/admin123)"
	@echo "PgAdmin: http://localhost:5050 (admin@example.com/admin)"
	@echo "Redis Commander: http://localhost:8081"

dev-build:
	@echo "$(BLUE)Building development images...$(NC)"
	docker-compose up --build -d
	@echo "$(GREEN)Development images built and started$(NC)"

dev-down:
	@echo "$(BLUE)Stopping development environment...$(NC)"
	docker-compose down
	@echo "$(GREEN)Development environment stopped$(NC)"

# Production targets
prod:
	@echo "$(BLUE)Starting production environment...$(NC)"
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
	@echo "$(GREEN)Production environment started$(NC)"
	@echo "Frontend: http://localhost"
	@echo "API: http://localhost/api"

prod-build:
	@echo "$(BLUE)Building production images...$(NC)"
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
	@echo "$(GREEN)Production images built and started$(NC)"

prod-down:
	@echo "$(BLUE)Stopping production environment...$(NC)"
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml down
	@echo "$(GREEN)Production environment stopped$(NC)"

# Testing targets
test:
	@echo "$(BLUE)Running all tests...$(NC)"
	docker-compose exec backend pytest -v

test-backend:
	@echo "$(BLUE)Running backend tests...$(NC)"
	docker-compose exec backend pytest -v

test-frontend:
	@echo "$(BLUE)Running frontend tests...$(NC)"
	docker-compose exec frontend npm test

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
