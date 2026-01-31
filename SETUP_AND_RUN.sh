#!/bin/bash
# MEDICAL APPOINTMENT SYSTEM - COMPLETE RUN GUIDE
# Date: January 7, 2026
# Status: ✅ READY TO RUN

echo "╔═══════════════════════════════════════════════════════════════════════════╗"
echo "║                    🏥 MEDICAL APPOINTMENT SYSTEM 🏥                       ║"
echo "║              FRONTEND & BACKEND CONNECTED - READY TO RUN! ✅              ║"
echo "╚═══════════════════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Step 1: Installation
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}STEP 1: INSTALL DEPENDENCIES${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Frontend dependencies already installed${NC}"
fi

echo ""

# Check backend dependencies
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    cd backend
    npm install
    cd ..
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Backend dependencies already installed${NC}"
fi

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ All dependencies installed successfully!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo ""

# Step 2: Instructions
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}STEP 2: START THE SERVERS (OPEN TWO TERMINALS)${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${YELLOW}┌─ TERMINAL 1: BACKEND SERVER ─────────────────────────────────────────────┐${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ Command:${NC}"
echo -e "${YELLOW}│ ───────${NC}"
echo -e "${GREEN}│   cd backend && npm run dev${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ Expected Output:${NC}"
echo -e "${YELLOW}│ ──────────────${NC}"
echo -e "${GREEN}│   Server is running on port 5000${NC}"
echo -e "${GREEN}│   Environment: development${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ URL: http://localhost:5000${NC}"
echo -e "${YELLOW}│ Health Check: http://localhost:5000/api/health${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}└────────────────────────────────────────────────────────────────────────────┘${NC}"
echo ""

echo -e "${YELLOW}┌─ TERMINAL 2: FRONTEND SERVER ───────────────────────────────────────────┐${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ Command:${NC}"
echo -e "${YELLOW}│ ───────${NC}"
echo -e "${GREEN}│   npm run dev${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ Expected Output:${NC}"
echo -e "${YELLOW}│ ──────────────${NC}"
echo -e "${GREEN}│   Local:   http://localhost:5173${NC}"
echo -e "${GREEN}│   Ready in XXms${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}│ URL: http://localhost:5173${NC}"
echo -e "${YELLOW}│${NC}"
echo -e "${YELLOW}└────────────────────────────────────────────────────────────────────────────┘${NC}"
echo ""
echo ""

# Step 3: What to test
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}STEP 3: TEST THE APPLICATION${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${YELLOW}TEST 1: Sign Up${NC}"
echo -e "${YELLOW}──────────────${NC}"
echo "1. Go to: http://localhost:5173/register"
echo "2. Fill the form:"
echo "   • Name: John Doe"
echo "   • Email: john@example.com"
echo "   • Phone: 1234567890"
echo "   • Password: password123"
echo "   • Role: Select 'Doctor' or 'Patient'"
echo "3. Click 'Create Account'"
echo -e "${GREEN}✅ You should see success message and be logged in${NC}"
echo ""

echo -e "${YELLOW}TEST 2: Doctor Login${NC}"
echo -e "${YELLOW}────────────────────${NC}"
echo "1. Go to: http://localhost:5173/doctor/login"
echo "2. Enter:"
echo "   • Email: john@example.com"
echo "   • Password: password123"
echo "3. Click 'Sign In'"
echo -e "${GREEN}✅ You should see success message and be on /doctor/dashboard${NC}"
echo ""

echo -e "${YELLOW}TEST 3: API Health Check${NC}"
echo -e "${YELLOW}────────────────────────${NC}"
echo "Run this command in terminal:"
echo -e "${GREEN}curl http://localhost:5000/api/health${NC}"
echo -e "${GREEN}✅ Should return: {\"status\":\"OK\",\"message\":\"Server is running\"}${NC}"
echo ""
echo ""

# Step 4: API Endpoints
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}STEP 4: API ENDPOINTS AVAILABLE${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${YELLOW}Authentication:${NC}"
echo "  POST   /api/auth/register       ✅ Register new user"
echo "  POST   /api/auth/login          ✅ Login user"
echo "  GET    /api/auth/me             ✅ Get current user (protected)"
echo "  PUT    /api/auth/update         ✅ Update profile (protected)"
echo ""

echo -e "${YELLOW}Doctors:${NC}"
echo "  GET    /api/doctors             ✅ List all doctors"
echo "  GET    /api/doctors/:id         ✅ Get doctor details"
echo "  POST   /api/doctors/profile     ✅ Create/update profile (protected)"
echo "  PUT    /api/doctors/availability ✅ Update availability (protected)"
echo "  PUT    /api/doctors/approve/:id ✅ Approve doctor (admin)"
echo ""

echo -e "${YELLOW}Users:${NC}"
echo "  GET    /api/users/profile      ✅ Get user profile (protected)"
echo "  PUT    /api/users/profile      ✅ Update user (protected)"
echo ""

echo -e "${YELLOW}Appointments:${NC}"
echo "  POST   /api/appointments        ✅ Create appointment"
echo "  GET    /api/appointments/user   ✅ Get user appointments"
echo "  GET    /api/appointments/doctor ✅ Get doctor appointments"
echo "  PUT    /api/appointments/:id    ✅ Update appointment"
echo "  DELETE /api/appointments/:id    ✅ Cancel appointment"
echo ""
echo ""

# Step 5: Features Connected
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}STEP 5: FEATURES CONNECTED${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${GREEN}✅ Frontend API Service${NC}"
echo "   Location: src/services/api.js"
echo "   Features: Axios, interceptors, endpoint definitions"
echo ""

echo -e "${GREEN}✅ Redux Authentication${NC}"
echo "   Location: src/features/auth/authSlice.js"
echo "   Features: registerUser, loginUser, getCurrentUser thunks"
echo ""

echo -e "${GREEN}✅ Sign-Up Page${NC}"
echo "   Location: src/pages/auth/Register.jsx"
echo "   Features: Connected to /api/auth/register"
echo ""

echo -e "${GREEN}✅ Doctor Login${NC}"
echo "   Location: src/pages/auth/DoctorLogin.jsx"
echo "   Features: Connected to /api/auth/login, role verification"
echo ""

echo -e "${GREEN}✅ JWT Token Management${NC}"
echo "   Features: Auto-inject in requests, localStorage persistence"
echo ""

echo -e "${GREEN}✅ Backend Security${NC}"
echo "   Features: authMiddleware, adminMiddleware, CORS, bcrypt"
echo ""
echo ""

# Step 6: Troubleshooting
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}TROUBLESHOOTING${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${YELLOW}❌ Error: Port 5000 already in use${NC}"
echo "   Solution: Change PORT in backend/.env to 3001"
echo "   Then update VITE_API_BASE_URL in .env to http://localhost:3001/api"
echo ""

echo -e "${YELLOW}❌ Error: CORS Error in browser console${NC}"
echo "   Solution:"
echo "   • Ensure backend is running on http://localhost:5000"
echo "   • Check .env files have correct URLs"
echo "   • Clear browser cache: Ctrl+Shift+Del"
echo ""

echo -e "${YELLOW}❌ Error: Cannot GET /api/auth/register${NC}"
echo "   Solution:"
echo "   • Start backend first (Terminal 1)"
echo "   • Check if backend server is running on port 5000"
echo "   • Test with: curl http://localhost:5000/api/health"
echo ""

echo -e "${YELLOW}❌ Error: MongoDB Connection Failed${NC}"
echo "   Solution:"
echo "   • Check MONGODB_URI in backend/.env is correct"
echo "   • If using Atlas, ensure your IP is whitelisted"
echo "   • Test with: curl http://localhost:5000/api/health"
echo ""

echo -e "${YELLOW}❌ Error: Invalid token on page refresh${NC}"
echo "   Solution:"
echo "   • Clear localStorage: F12 → Application → Clear Site Data"
echo "   • Login again"
echo ""
echo ""

# Final summary
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                                           ║${NC}"
echo -e "${GREEN}║              ✅ YOU'RE ALL SET! RUN THE COMMANDS ABOVE! ✅               ║${NC}"
echo -e "${GREEN}║                                                                           ║${NC}"
echo -e "${GREEN}║  Frontend: http://localhost:5173                                         ║${NC}"
echo -e "${GREEN}║  Backend:  http://localhost:5000                                         ║${NC}"
echo -e "${GREEN}║                                                                           ║${NC}"
echo -e "${GREEN}║  Status: ✅ READY FOR DEVELOPMENT                                        ║${NC}"
echo -e "${GREEN}║  Integration: ✅ COMPLETE                                                ║${NC}"
echo -e "${GREEN}║                                                                           ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "For detailed documentation, see:"
echo "  • SETUP_GUIDE.md - Complete setup documentation"
echo "  • QUICK_START.md - Quick reference"
echo "  • CONNECTION_SUMMARY.md - Integration overview"
echo "  • ARCHITECTURE.md - System diagrams"
echo "  • CHANGES_SUMMARY.md - Files created/modified"
echo ""
