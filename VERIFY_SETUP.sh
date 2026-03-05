#!/bin/bash

echo "🔍 Verifying Docker Consolidation Setup..."
echo ""

# Check if only one docker-compose.yml exists
echo "1️⃣  Docker Compose Files:"
COMPOSE_COUNT=$(find . -maxdepth 1 -name "docker-compose*.yml" | wc -l)
if [ $COMPOSE_COUNT -eq 1 ]; then
    echo "   ✅ Only 1 docker-compose.yml found (unified)"
else
    echo "   ❌ ERROR: Found $COMPOSE_COUNT docker-compose files"
fi

# Check for environment templates
echo ""
echo "2️⃣  Configuration Templates:"
if [ -f ".env.example" ]; then
    echo "   ✅ .env.example found"
else
    echo "   ❌ .env.example missing"
fi

if [ -f ".env.production.example" ]; then
    echo "   ✅ .env.production.example found"
else
    echo "   ❌ .env.production.example missing"
fi

# Check if .env exists (development)
echo ""
echo "3️⃣  Development Configuration:"
if [ -f ".env" ]; then
    echo "   ✅ .env found"
    if grep -q "ENVIRONMENT=developme#!/bin/bash

echo "🔍 Verifying Docker Consolidation Setup..."
echo ""

# Check if only one docVI
echo "?tiecho ""

# Check if only one docker-compose.yml exv 
# Cheundecho "1️⃣  Docker Compose Files:"
COMPOS# COMPOSE_COUNT=$(find . -maxdepth 1 -""if [ $COMPOSE_COUNT -eq 1 ]; then
    echo "   ✅ Only 1 docker-comporr    echo "   ✅ Only 1 docker-cd.else
    echo "   ❌ ERROR: Found $COMPOSE_COUNT docker-cur   .yfi

# Check for environment templates
echo ""
echo "2️⃣  Conf@]
"; echo ""
echo "2️⃣  Configura
 echo " eif [ -f ".env.example" ]; then
    echo      eho "   ❌ $file still exielse
    echo "   ❌ .env.example -c   osfi

if [ -f ".env.production.example"r 
omp    echo "   ✅ .env.production.example/delse
    echo "   ❌ .env.production.example po   ymfi

# Check if .env exists (development)
echo ""po
e.yecho ""
echo "3️⃣  Development mpecho "nfif [ -f ".env" ]; then
    echo "   ✅ .on    echo "   ✅ .env?     ifentation Files:"
DOC_FI
echo "🔍 Verifying Docker Consolidation SetuFIEecho ""

# Check if only one docVI
echo "?tiechSU
# Chemd"echo "?tiecho ""

# CIL
# Check if only o [ # Cheundecho "1️⃣  Docker Compose FileilCOMPOS# COMPOSE_COUNT=$(find . -maxdepth 1 - $    echo "   ✅ Only 1 docker-comporr    echo "   ✅ Only 1 docker-cd.else
 ch    echo "   ❌ ERROR: Found $COMPOSE_COUNT docker-cur   .yfi

# Check forec
# Check for environment templates
echo ""
echo "2️⃣  Con"3.echo ""
echo "2️⃣  Conf@]
"; "echo "es"; echo ""
echo "2?0echo "2 (Ba echo " eif [ -f ".env.:     echo      eho "   ❌ $fild)"
