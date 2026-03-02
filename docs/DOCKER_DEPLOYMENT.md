# Docker Deployment & Migration Guide

Complete guide for deploying Couples App to production and migrating between environments.

## 📋 Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Local to Production Migration](#local-to-production-migration)
- [Database Migration](#database-migration)
- [Deployment Strategies](#deployment-strategies)
- [Monitoring & Logs](#monitoring--logs)
- [Rollback Procedures](#rollback-procedures)

## ✅ Pre-Deployment Checklist

### Security

- [ ] Generate new `SECRET_KEY` for production
- [ ] Set `DEBUG=False`
- [ ] Configure SSL/TLS certificates
- [ ] Review `ALLOWED_HOSTS`
- [ ] Update CORS configuration
- [ ] Enable security headers in Nginx
- [ ] Configure firewall rules
- [ ] Review and restrict database access
- [ ] Set strong Redis password
- [ ] Enable HTTPS enforcement

### Configuration

- [ ] Update environment variables in `.env.docker`
- [ ] Configure email backend (SMTP)
- [ ] Set up backup strategy
- [ ] Configure log aggregation
- [ ] Set resource limits
- [ ] Configure health checks
- [ ] Set up monitoring/alerting

### Data

- [ ] Backup existing production database
- [ ] Test database migration script
- [ ] Verify media file storage
- [ ] Check static files collection
- [ ] Review and clean up old data

### Code

- [ ] Run all tests locally
- [ ] Code review completed
- [ ] Migrations tested
- [ ] Performance tested
- [ ] Security scan completed

## 🚀 Local to Production Migration

### Step 1: Prepare Production Environment

```bash
# SSH into production server
ssh user@production-server

# Navigate to application directory
cd /opt/couples-app

# Create production .env file
cat > .env.docker << EOF
ENVIRONMENT=production
DEBUG=False
SECRET_KEY=$(python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())')
POSTGRES_DB=pulse_prod
POSTGRES_USER=pulse_prod
POSTGRES_PASSWORD=$(openssl rand -base64 32)
REDIS_PASSWORD=$(openssl rand -base64 32)
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
VITE_API_URL=https://yourdomain.com/api
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
EOF

# Secure environment file
chmod 600 .env.docker
```

### Step 2: Prepare Docker Registry (if using)

```bash
# Login to Docker registry
docker login ghcr.io -u username -p token

# Tag images
docker tag couples-backend:latest ghcr.io/username/couples-backend:v1.0.0
docker tag couples-frontend:latest ghcr.io/username/couples-frontend:v1.0.0

# Push to registry
docker push ghcr.io/username/couples-backend:v1.0.0
docker push ghcr.io/username/couples-frontend:v1.0.0
```

### Step 3: Deploy Application

```bash
# Pull latest code
git pull origin main

# Build images
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Verify startup
docker-compose ps

# Check logs
docker-compose logs -f backend
```

### Step 4: Run Database Migrations

```bash
# Apply migrations
docker-compose exec backend python manage.py migrate

# Collect static files
docker-compose exec backend python manage.py collectstatic --noinput

# Create superuser (if first deployment)
docker-compose exec backend python manage.py createsuperuser
```

### Step 5: Verify Deployment

```bash
# Health checks
docker-compose ps

# API endpoint
curl https://yourdomain.com/api/

# Admin panel
curl -L https://yourdomain.com/admin/

# Database
docker-compose exec db psql -U pulse_prod -d pulse_prod -c "SELECT VERSION();"

# Static files served
curl https://yourdomain.com/static/
```

## 🗄️ Database Migration

### Backup Strategy

```bash
# Create backup before migration
docker-compose exec db pg_dump -U pulse -d pulse > backup_$(date +%Y%m%d_%H%M%S).sql

# Compress backup
gzip backup_*.sql

# Upload to backup storage
aws s3 cp backup_*.sql.gz s3://your-backup-bucket/
```

### Migration Procedure

```bash
# 1. Stop application (keep database running)
docker-compose stop backend frontend nginx

# 2. Backup current database
docker-compose exec db pg_dump -U pulse -d pulse > pre-migration-backup.sql

# 3. Run migrations
docker-compose exec db python manage.py migrate --plan  # Preview
docker-compose exec db python manage.py migrate         # Execute

# 4. Verify migrations
docker-compose exec db python manage.py showmigrations

# 5. Restart services
docker-compose up -d backend frontend nginx

# 6. Test endpoints
curl https://yourdomain.com/api/
```

### Rollback Database

```bash
# Stop application
docker-compose stop backend frontend nginx

# Restore from backup
docker-compose exec -T db psql -U pulse -d pulse < backup_before_migration.sql

# Restart
docker-compose up -d backend frontend nginx
```

## 🔄 Deployment Strategies

### Blue-Green Deployment

```bash
# Blue environment running
docker-compose up -d

# Deploy Green (new) environment
docker-compose -f docker-compose.yml -f docker-compose.green.yml up -d

# Switch traffic (update DNS/proxy)
# Verify Green is working
curl https://yourdomain.com/api/

# Keep Blue as rollback
# Later, remove Blue
docker-compose -f docker-compose.green.yml down
```

### Canary Deployment

```bash
# 1. Start with small percentage of traffic on new version
# 2. Monitor metrics
# 3. Gradually increase traffic
# 4. Full rollout or rollback

# Update Nginx upstream to weighted distribution
# upstream backend {
#   server backend-old:8000 weight=90;
#   server backend-new:8000 weight=10;
# }

# Increase new version weight gradually
# Reload Nginx
docker-compose exec nginx nginx -s reload
```

### Rolling Deployment

```bash
# Update one service at a time
docker-compose up -d --no-deps --build backend
# Wait for health checks
sleep 30
# Verify
docker-compose logs -f backend | head -20
# Update next service
docker-compose up -d --no-deps --build frontend
```

## 📊 Monitoring & Logs

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend

# Timestamps
docker-compose logs --timestamps backend
```

### Export Logs

```bash
# Export to file
docker-compose logs > logs_$(date +%Y%m%d_%H%M%S).txt

# Analyze logs
docker-compose logs backend | grep ERROR

# Monitor in real-time
watch -n 5 'docker-compose logs -f | tail -20'
```

### Health Monitoring

```bash
# Check health status
docker-compose ps

# Detailed health info
docker inspect couples-backend | grep -A 10 Health

# Manual health check
curl http://localhost:8000/health/

# Database check
docker-compose exec db pg_isready

# Redis check
docker-compose exec redis redis-cli ping
```

## 🔄 Rollback Procedures

### Quick Rollback

```bash
# Stop current version
docker-compose stop backend frontend

# Switch back to previous image
docker pull ghcr.io/username/couples-backend:v0.9.0
docker tag ghcr.io/username/couples-backend:v0.9.0 couples-backend:latest

# Restart with previous version
docker-compose up -d backend frontend

# Verify
docker-compose logs -f backend
```

### Database Rollback

```bash
# Stop services
docker-compose stop

# Restore database from backup
docker-compose exec -T db psql -U pulse -d pulse < backup_before_upgrade.sql

# Start services
docker-compose up -d

# Verify data integrity
docker-compose exec db psql -U pulse -d pulse -c "SELECT COUNT(*) FROM users;"
```

### Complete Rollback

```bash
# 1. Document current state
docker-compose ps > current_state.txt
docker-compose logs > current_logs.txt

# 2. Stop all services
docker-compose down

# 3. Restore database
docker-compose up -d db redis
docker-compose exec -T db psql -U pulse -d pulse < backup.sql

# 4. Rollback images
export VERSION=v0.9.0
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# 5. Verify
docker-compose ps
docker-compose logs -f backend
```

## 📝 Deployment Checklist

Before Going Live:

- [ ] All tests passing
- [ ] Database migrations tested
- [ ] Backups created
- [ ] SSL certificates valid
- [ ] Environment variables configured
- [ ] Health checks passing
- [ ] Logging configured
- [ ] Monitoring set up
- [ ] Alerts configured
- [ ] Documentation updated
- [ ] Team notified
- [ ] Maintenance window scheduled (if needed)

After Deployment:

- [ ] Services running (`docker-compose ps`)
- [ ] Endpoints responding
- [ ] Database queries working
- [ ] Logs showing normal operation
- [ ] No critical errors
- [ ] Performance acceptable
- [ ] Users can log in
- [ ] Data integrity verified
- [ ] Backup completed
- [ ] Documentation updated

## 🚨 Emergency Procedures

### Application Down

```bash
# 1. Check service status
docker-compose ps

# 2. Check logs for errors
docker-compose logs -f backend

# 3. Restart services
docker-compose restart backend

# 4. If still down, rollback
docker-compose down
# Restore from backup and previous version
```

### Database Issues

```bash
# 1. Check database health
docker-compose exec db pg_isready

# 2. View database logs
docker-compose logs db

# 3. Restart database
docker-compose restart db

# 4. Check connections
docker-compose exec db psql -U pulse -c "SELECT * FROM pg_stat_activity;"

# 5. If corrupted, restore backup
docker-compose exec -T db psql -U pulse -d pulse < backup.sql
```

### High CPU/Memory

```bash
# 1. Check resource usage
docker stats

# 2. Identify problematic container
docker-compose logs <service> | grep -i memory

# 3. Increase resources in docker-compose
# Modify deploy.resources.limits

# 4. Restart container
docker-compose restart <service>

# 5. Check for memory leaks
docker-compose exec backend python -m memory_profiler script.py
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Django Deployment Guide](https://docs.djangoproject.com/en/4.2/howto/deployment/)
- [PostgreSQL Backup & Restore](https://www.postgresql.org/docs/16/backup.html)
- [Nginx Documentation](https://nginx.org/en/docs/)

---

For additional help, consult DOCKER_SETUP.md or contact your DevOps team.
