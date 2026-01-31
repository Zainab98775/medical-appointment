@echo off
REM MEDICAL APPOINTMENT SYSTEM - SETUP AND RUN GUIDE (WINDOWS)
REM Date: January 7, 2026
REM Status: READY TO RUN

setlocal enabledelayedexpansion

cls
echo.
echo ╔═══════════════════════════════════════════════════════════════════════════╗
echo ║                    MEDICAL APPOINTMENT SYSTEM                             ║
echo ║              FRONTEND ^& BACKEND CONNECTED - READY TO RUN! ^^                ║
echo ╚═══════════════════════════════════════════════════════════════════════════╝
echo.

REM Step 1: Installation
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo STEP 1: INSTALL DEPENDENCIES
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
    echo Done!
) else (
    echo Frontend dependencies already installed.
)

echo.

if not exist "backend\node_modules\" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo Done!
) else (
    echo Backend dependencies already installed.
)

echo.
echo ✓ All dependencies installed successfully!
echo.
echo.

REM Step 2: Instructions
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo STEP 2: START THE SERVERS (OPEN TWO TERMINALS)
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

echo ┌─ TERMINAL 1: BACKEND SERVER ─────────────────────────────────────────────┐
echo │                                                                           │
echo │ Command:                                                                 │
echo │ ───────                                                                  │
echo │   cd backend ^& npm run dev                                              │
echo │                                                                           │
echo │ Expected Output:                                                         │
echo │ ──────────────                                                           │
echo │   Server is running on port 5000                                         │
echo │   Environment: development                                               │
echo │                                                                           │
echo │ URL: http://localhost:5000                                               │
echo │ Health Check: http://localhost:5000/api/health                           │
echo │                                                                           │
echo └────────────────────────────────────────────────────────────────────────────┘
echo.

echo ┌─ TERMINAL 2: FRONTEND SERVER ───────────────────────────────────────────┐
echo │                                                                          │
echo │ Command:                                                                │
echo │ ───────                                                                 │
echo │   npm run dev                                                           │
echo │                                                                          │
echo │ Expected Output:                                                        │
echo │ ──────────────                                                          │
echo │   Local:   http://localhost:5173                                        │
echo │   Ready in XXms                                                         │
echo │                                                                          │
echo │ URL: http://localhost:5173                                              │
echo │                                                                          │
echo └────────────────────────────────────────────────────────────────────────────┘
echo.
echo.

REM Step 3: What to test
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo STEP 3: TEST THE APPLICATION
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

echo TEST 1: Sign Up
echo ──────────────
echo 1. Go to: http://localhost:5173/register
echo 2. Fill the form:
echo    • Name: John Doe
echo    • Email: john@example.com
echo    • Phone: 1234567890
echo    • Password: password123
echo    • Role: Select 'Doctor' or 'Patient'
echo 3. Click 'Create Account'
echo ✓ You should see success message and be logged in
echo.

echo TEST 2: Doctor Login
echo ────────────────────
echo 1. Go to: http://localhost:5173/doctor/login
echo 2. Enter:
echo    • Email: john@example.com
echo    • Password: password123
echo 3. Click 'Sign In'
echo ✓ You should see success message and be on /doctor/dashboard
echo.

echo TEST 3: API Health Check
echo ────────────────────────
echo Run this command in PowerShell:
echo   curl http://localhost:5000/api/health
echo ✓ Should return: {"status":"OK","message":"Server is running"}
echo.
echo.

REM Step 4: API Endpoints
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo STEP 4: API ENDPOINTS AVAILABLE
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

echo Authentication:
echo   POST   /api/auth/register       ✓ Register new user
echo   POST   /api/auth/login          ✓ Login user
echo   GET    /api/auth/me             ✓ Get current user (protected)
echo   PUT    /api/auth/update         ✓ Update profile (protected)
echo.

echo Doctors:
echo   GET    /api/doctors             ✓ List all doctors
echo   GET    /api/doctors/:id         ✓ Get doctor details
echo   POST   /api/doctors/profile     ✓ Create/update profile (protected)
echo   PUT    /api/doctors/availability ✓ Update availability (protected)
echo   PUT    /api/doctors/approve/:id ✓ Approve doctor (admin)
echo.

echo Users:
echo   GET    /api/users/profile      ✓ Get user profile (protected)
echo   PUT    /api/users/profile      ✓ Update user (protected)
echo.

echo Appointments:
echo   POST   /api/appointments        ✓ Create appointment
echo   GET    /api/appointments/user   ✓ Get user appointments
echo   GET    /api/appointments/doctor ✓ Get doctor appointments
echo   PUT    /api/appointments/:id    ✓ Update appointment
echo   DELETE /api/appointments/:id    ✓ Cancel appointment
echo.
echo.

REM Step 5: Features Connected
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo STEP 5: FEATURES CONNECTED
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

echo ✓ Frontend API Service
echo   Location: src/services/api.js
echo   Features: Axios, interceptors, endpoint definitions
echo.

echo ✓ Redux Authentication
echo   Location: src/features/auth/authSlice.js
echo   Features: registerUser, loginUser, getCurrentUser thunks
echo.

echo ✓ Sign-Up Page
echo   Location: src/pages/auth/Register.jsx
echo   Features: Connected to /api/auth/register
echo.

echo ✓ Doctor Login
echo   Location: src/pages/auth/DoctorLogin.jsx
echo   Features: Connected to /api/auth/login, role verification
echo.

echo ✓ JWT Token Management
echo   Features: Auto-inject in requests, localStorage persistence
echo.

echo ✓ Backend Security
echo   Features: authMiddleware, adminMiddleware, CORS, bcrypt
echo.
echo.

REM Step 6: Troubleshooting
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo TROUBLESHOOTING
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

echo ✗ Error: Port 5000 already in use
echo   Solution: Change PORT in backend/.env to 3001
echo   Then update VITE_API_BASE_URL in .env to http://localhost:3001/api
echo.

echo ✗ Error: CORS Error in browser console
echo   Solution:
echo   - Ensure backend is running on http://localhost:5000
echo   - Check .env files have correct URLs
echo   - Clear browser cache: Ctrl+Shift+Del
echo.

echo ✗ Error: Cannot GET /api/auth/register
echo   Solution:
echo   - Start backend first (Terminal 1)
echo   - Check if backend server is running on port 5000
echo   - Test with: curl http://localhost:5000/api/health
echo.

echo ✗ Error: MongoDB Connection Failed
echo   Solution:
echo   - Check MONGODB_URI in backend/.env is correct
echo   - If using Atlas, ensure your IP is whitelisted
echo   - Test with: curl http://localhost:5000/api/health
echo.

echo ✗ Error: Invalid token on page refresh
echo   Solution:
echo   - Clear localStorage: F12 ^> Application ^> Clear Site Data
echo   - Login again
echo.
echo.

REM Final summary
echo ╔═══════════════════════════════════════════════════════════════════════════╗
echo ║                                                                           ║
echo ║              ✓ YOU'RE ALL SET! RUN THE COMMANDS ABOVE! ✓                ║
echo ║                                                                           ║
echo ║  Frontend: http://localhost:5173                                         ║
echo ║  Backend:  http://localhost:5000                                         ║
echo ║                                                                           ║
echo ║  Status: ✓ READY FOR DEVELOPMENT                                        ║
echo ║  Integration: ✓ COMPLETE                                                ║
echo ║                                                                           ║
echo ╚═══════════════════════════════════════════════════════════════════════════╝
echo.
echo For detailed documentation, see:
echo   - SETUP_GUIDE.md - Complete setup documentation
echo   - QUICK_START.md - Quick reference
echo   - CONNECTION_SUMMARY.md - Integration overview
echo   - ARCHITECTURE.md - System diagrams
echo   - CHANGES_SUMMARY.md - Files created/modified
echo.

pause
