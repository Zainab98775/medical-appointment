# Frontend-Backend Connection Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (Make sure it's running or you have MongoDB Atlas connection string)

## Installation Steps

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd ..
npm install
npm install axios
```

## Configuration

### Backend (.env file - already configured)
The backend `.env` file is already configured with:
- PORT=5000
- MongoDB connection (MongoDB Atlas)
- JWT_SECRET
- CLIENT_URL=http://localhost:5173

### Frontend (.env file - already configured)
The frontend `.env` file is already configured with:
- VITE_API_BASE_URL=http://localhost:5000/api

## Running the Application

### Option 1: Run Both Frontend and Backend (Recommended)

#### Terminal 1 - Start Backend Server:
```bash
cd backend
npm run dev
```

The backend will start on: **http://localhost:5000**

#### Terminal 2 - Start Frontend Server:
```bash
npm run dev
```

The frontend will start on: **http://localhost:5173**

### Option 2: Run with Start Scripts (Production)

#### Terminal 1 - Start Backend:
```bash
cd backend
npm start
```

#### Terminal 2 - Start Frontend:
```bash
npm run build && npm run preview
```

## Testing the Connection

### 1. Test Sign Up
- Navigate to: http://localhost:5173/register
- Fill in the form with:
  - Name: Test User
  - Email: test@example.com
  - Password: password123
  - Confirm Password: password123
  - Role: Select either "patient" or "doctor"
- Click "Create Account"
- You should see a success message and be redirected to your dashboard

### 2. Test Doctor Login
- Navigate to: http://localhost:5173/doctor/login
- Use the credentials from the registration
- You should be logged in and redirected to the doctor dashboard

### 3. Check API Endpoints
You can also test the backend API using curl or Postman:

```bash
# Test health check
curl http://localhost:5000/api/health

# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. John Doe",
    "email": "doctor@example.com",
    "phone": "1234567890",
    "password": "password123",
    "role": "doctor"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123"
  }'
```

## Features Implemented

### Authentication
- ✅ User Registration (Patient & Doctor)
- ✅ User Login
- ✅ JWT Token Management
- ✅ Redux State Management
- ✅ Token Persistence (localStorage)
- ✅ Automatic Token Injection in Requests
- ✅ Auto Logout on 401 Errors

### Doctor Features
- ✅ Doctor-specific Login
- ✅ Create/Update Doctor Profile
- ✅ Update Availability
- ✅ Doctor Approval System (Admin)

### API Endpoints Available

**Authentication:**
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user (requires token)
- PUT `/api/auth/update` - Update user profile (requires token)

**Doctors:**
- GET `/api/doctors` - List all doctors (with filters)
- GET `/api/doctors/:id` - Get specific doctor
- POST `/api/doctors/profile` - Create/Update doctor profile (requires token)
- PUT `/api/doctors/availability` - Update availability (requires token)
- PUT `/api/doctors/approve/:id` - Approve doctor (admin only)
- DELETE `/api/doctors/:id` - Delete doctor profile

**Users:**
- GET `/api/users/profile` - Get user profile (requires token)
- PUT `/api/users/profile` - Update user profile (requires token)

**Appointments:**
- POST `/api/appointments` - Create appointment
- GET `/api/appointments/user` - Get user appointments
- GET `/api/appointments/doctor` - Get doctor appointments
- PUT `/api/appointments/:id` - Update appointment
- DELETE `/api/appointments/:id` - Cancel appointment

## Troubleshooting

### Port Already in Use
If port 5000 or 5173 is already in use:

```bash
# Change backend port
PORT=3001 npm run dev

# Change frontend port
npm run dev -- --port 3000
```

### CORS Errors
If you see CORS errors, make sure:
1. Backend is running on http://localhost:5000
2. Frontend VITE_API_BASE_URL in .env points to http://localhost:5000/api
3. Backend .env CLIENT_URL is set to http://localhost:5173

### MongoDB Connection Issues
If MongoDB connection fails:
1. Ensure MongoDB is running
2. Check the MONGODB_URI in backend/.env
3. For MongoDB Atlas, ensure your IP is whitelisted

### Token Issues
If you get "Invalid token" errors:
1. Clear localStorage: Open DevTools > Application > Clear Site Data
2. Register/Login again
3. Make sure JWT_SECRET is consistent in backend/.env

## Next Steps

1. **Create more pages**: Login page for patients, Patient dashboard, Appointment booking
2. **Add doctor profile completion**: Full profile form with specializations
3. **Implement appointments**: Create, view, and manage appointments
4. **Add notification system**: Email/SMS notifications for appointments
5. **Deploy**: Deploy frontend to Vercel, backend to Heroku or your preferred hosting

