#!/bin/bash

echo "🚀 Collaborative Editing Platform - Setup Script"
echo "================================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker is not installed${NC}"
    echo "   Redis setup requires Docker. Please install Docker."
else
    echo -e "${GREEN}✅ Docker found${NC}"
fi

# Install root dependencies
echo -e "\n${YELLOW}Installing root dependencies...${NC}"
npm install

# Install frontend dependencies
echo -e "\n${YELLOW}Installing frontend dependencies...${NC}"
cd frontend
npm install
cd ..

# Install backend dependencies
echo -e "\n${YELLOW}Installing backend dependencies...${NC}"
cd backend
npm install
cd ..

echo -e "\n${GREEN}================================================${NC}"
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo -e "${GREEN}================================================${NC}"

echo -e "\n${YELLOW}Next steps:${NC}"
echo -e "  1. Start Redis:    ${GREEN}npm run docker:up${NC}"
echo -e "  2. Start dev servers: ${GREEN}npm run dev${NC}"
echo -e "  3. Open browser:   ${GREEN}http://localhost:3000${NC}"

echo -e "\n${YELLOW}Available commands:${NC}"
echo -e "  ${GREEN}npm run dev${NC}         - Start development servers"
echo -e "  ${GREEN}npm run build${NC}       - Build for production"
echo -e "  ${GREEN}npm start${NC}          - Start production servers"
echo -e "  ${GREEN}npm run docker:up${NC}   - Start Redis"
echo -e "  ${GREEN}npm run docker:down${NC} - Stop Redis"
echo -e "  ${GREEN}npm run docker:logs${NC} - View Redis logs"

echo ""
