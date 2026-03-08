#!/bin/bash

echo "🏥 BBC API - Health Check"
echo "========================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo -n "Node.js: "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} $NODE_VERSION"
else
    echo -e "${RED}✗ Not installed${NC}"
    exit 1
fi

# Check if npm is installed
echo -n "npm: "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓${NC} $NPM_VERSION"
else
    echo -e "${RED}✗ Not installed${NC}"
    exit 1
fi

# Check if Docker is installed
echo -n "Docker: "
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version | cut -d ' ' -f3 | cut -d ',' -f1)
    echo -e "${GREEN}✓${NC} $DOCKER_VERSION"
else
    echo -e "${RED}✗ Not installed${NC}"
    exit 1
fi

# Check if Docker is running
echo -n "Docker daemon: "
if docker info &> /dev/null; then
    echo -e "${GREEN}✓ Running${NC}"
else
    echo -e "${RED}✗ Not running${NC}"
    exit 1
fi

# Check if node_modules exists
echo -n "Dependencies: "
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓ Installed${NC}"
else
    echo -e "${YELLOW}⚠ Not installed${NC}"
    echo "  Run: npm install"
fi

# Check if .env exists
echo -n "Environment: "
if [ -f ".env" ]; then
    echo -e "${GREEN}✓ .env exists${NC}"
else
    echo -e "${YELLOW}⚠ .env missing${NC}"
    echo "  Run: cp .env.example .env"
fi

# Check if PostgreSQL container is running
echo -n "PostgreSQL: "
if docker ps | grep -q "bbc-postgres"; then
    echo -e "${GREEN}✓ Running${NC}"
    
    # Check PostgreSQL connection
    echo -n "Database connection: "
    if docker exec bbc-postgres pg_isready -U postgres &> /dev/null; then
        echo -e "${GREEN}✓ Connected${NC}"
    else
        echo -e "${RED}✗ Not ready${NC}"
    fi
else
    echo -e "${YELLOW}⚠ Not running${NC}"
    echo "  Run: docker-compose up -d"
fi

# Check if Prisma client is generated
echo -n "Prisma Client: "
if [ -d "node_modules/.prisma" ]; then
    echo -e "${GREEN}✓ Generated${NC}"
else
    echo -e "${YELLOW}⚠ Not generated${NC}"
    echo "  Run: npm run prisma:generate"
fi

# Check if migrations are up to date
echo -n "Database migrations: "
if [ -d "prisma/migrations" ] && [ "$(ls -A prisma/migrations)" ]; then
    echo -e "${GREEN}✓ Exists${NC}"
else
    echo -e "${YELLOW}⚠ No migrations${NC}"
    echo "  Run: npm run prisma:migrate"
fi

echo ""
echo "========================="
echo "Health check complete!"
echo ""
