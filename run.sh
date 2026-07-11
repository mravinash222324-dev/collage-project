#!/bin/bash

# Configuration
PROJECT_ROOT=$(pwd)
AI_DIR="$PROJECT_ROOT/ai_microservice"
BACKEND_DIR="$PROJECT_ROOT/project_management_system"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${BLUE}Starting College Project Management System...${NC}"

# Function to handle shutdown
cleanup() {
    echo -e "\n${BLUE}Stopping all services...${NC}"
    kill $(jobs -p)
    exit
}

trap cleanup SIGINT SIGTERM

# 1. Start AI Microservice
echo -e "${CYAN}Starting AI Microservice on port 8001...${NC}"
cd "$AI_DIR"
source venv/bin/activate
uvicorn main:app --port 8001 --host 127.0.0.1 &
cd "$PROJECT_ROOT"

# 2. Start Django Backend
echo -e "${CYAN}Starting Django Backend on port 8000...${NC}"
cd "$BACKEND_DIR"
source venv/bin/activate
python manage.py runserver 8000 &
cd "$PROJECT_ROOT"

# 3. Start Vite Frontend
echo -e "${CYAN}Starting Vite Frontend...${NC}"
cd "$FRONTEND_DIR"
npm run dev &

# Wait for all background processes
echo -e "${GREEN}All services are starting up. Press Ctrl+C to stop everything.${NC}"
wait
