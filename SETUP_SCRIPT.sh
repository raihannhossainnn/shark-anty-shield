#!/bin/bash

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   SHARK ANTY REDESIGNED - Automated Setup Script          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Check if running from correct directory
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo -e "${RED}❌ Error: backend and frontend folders not found!${NC}"
    echo -e "${YELLOW}Please extract shark-anty-complete-fixed.zip first${NC}"
    echo -e "${YELLOW}Then run this script from the extracted folder${NC}"
    exit 1
fi

# Check Node.js
echo -e "${BLUE}🔍 Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not installed!${NC}"
    echo "Please install Node.js v16+ from https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✅ Node.js found: $NODE_VERSION${NC}"

# Check npm
echo -e "${BLUE}🔍 Checking npm...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not installed!${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}✅ npm found: $NPM_VERSION${NC}"
echo ""

# Install Backend
echo -e "${BLUE}📦 Installing Backend Dependencies...${NC}"
cd backend
if npm install; then
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${RED}❌ Failed to install backend dependencies${NC}"
    exit 1
fi

# Build Backend
echo ""
echo -e "${BLUE}🔨 Building Backend (TypeScript Compilation)...${NC}"
if npm run build; then
    echo -e "${GREEN}✅ Backend built successfully (0 errors!)${NC}"
else
    echo -e "${RED}❌ Backend build failed${NC}"
    exit 1
fi
cd ..
echo ""

# Install Frontend
echo -e "${BLUE}📦 Installing Frontend Dependencies...${NC}"
cd frontend
if npm install; then
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
    exit 1
fi
cd ..
echo ""

# Success message
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║            ✅ SETUP COMPLETE - READY TO RUN!             ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${YELLOW}🚀 TO START YOUR APPLICATION:${NC}"
echo ""
echo -e "${BLUE}Terminal 1 (Backend):${NC}"
echo "  cd backend"
echo "  npm start"
echo ""
echo -e "${BLUE}Terminal 2 (Frontend):${NC}"
echo "  cd frontend"
echo "  npm start"
echo ""
echo -e "${YELLOW}🌐 Then open: http://localhost:3000${NC}"
echo ""
echo -e "${GREEN}Happy Coding! 🎉${NC}"
