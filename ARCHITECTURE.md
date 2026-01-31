# Frontend-Backend Architecture & Data Flow

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT BROWSER                              │
│          http://localhost:5173 (Vite Frontend)                  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  React Components & Pages                                  │ │
│  │  ├─ /register      (Registration Page)                     │ │
│  │  ├─ /doctor/login  (Doctor Login Page)                     │ │
│  │  ├─ /login         (Patient Login Page)                    │ │
│  │  └─ /dashboards    (Various Dashboards)                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Redux Store (State Management)                            │ │
│  │  ├─ auth/authSlice.js  (User & Token State)               │ │
│  │  ├─ appointment/appointmentSlice.js                        │ │
│  │  └─ LocalStorage (Persistence)                             │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  API Service Layer (src/services/api.js)                   │ │
│  │                                                             │ │
│  │  Axios Instance:                                           │ │
│  │  • Base URL: http://localhost:5000/api                    │ │
│  │  • Request Interceptor (Add JWT Token)                    │ │
│  │  • Response Interceptor (Error Handling)                  │ │
│  │                                                             │ │
│  │  API Endpoints:                                            │ │
│  │  • authAPI.register()                                      │ │
│  │  • authAPI.login()                                         │ │
│  │  • doctorAPI.createOrUpdateProfile()                       │ │
│  │  • doctorAPI.listDoctors()                                 │ │
│  │  • appointmentAPI.createAppointment()                      │ │
│  └────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────┬──────────────────────────────┘
                                   │
                    HTTP(S) Request with JWT Token
                    ├─ Authorization: Bearer {token}
                    ├─ Content-Type: application/json
                    └─ CORS Headers
                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────┐
│               EXPRESS.JS BACKEND SERVER                         │
│           http://localhost:5000 (Node.js Server)                │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Routes Layer (src/routes/)                                │ │
│  │  ├─ /api/auth        → authRoutes.js                       │ │
│  │  ├─ /api/doctors     → doctorRoutes.js                     │ │
│  │  ├─ /api/users       → userRoutes.js                       │ │
│  │  ├─ /api/appointments → appointmentRoutes.js               │ │
│  │  └─ /api/health      → Health Check                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Middleware Layer (src/middleware/)                        │ │
│  │  ├─ CORS Middleware (Allow localhost:5173)               │ │
│  │  ├─ Body Parser (JSON)                                    │ │
│  │  ├─ Helmet (Security Headers)                             │ │
│  │  ├─ Morgan (Request Logging)                              │ │
│  │  ├─ authMiddleware (JWT Verification)                     │ │
│  │  ├─ adminMiddleware (Admin Role Check)                    │ │
│  │  └─ errorHandler (Error Response Formatting)              │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Controllers Layer (src/controllers/)                      │ │
│  │  ├─ authController                                         │ │
│  │  │  ├─ register() → Hash password, Create user, JWT token │ │
│  │  │  ├─ login()    → Verify password, Generate token       │ │
│  │  │  ├─ getMe()    → Return current user info              │ │
│  │  │  └─ updateUser()→ Update user profile                  │ │
│  │  │                                                         │ │
│  │  └─ doctorController                                      │ │
│  │     ├─ createOrUpdateProfile() → Link to User, Save Doc   │ │
│  │     ├─ getDoctor()      → Fetch from DB                   │ │
│  │     ├─ listDoctors()    → Fetch all with filters          │ │
│  │     ├─ updateAvailability()→ Update schedule              │ │
│  │     ├─ approveDoctor()  → Admin action                    │ │
│  │     └─ deleteProfile()  → Remove doctor profile           │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Models Layer (src/models/) - Mongoose Schemas            │ │
│  │  ├─ User Model                                             │ │
│  │  │  ├─ name (String, required)                            │ │
│  │  │  ├─ email (String, unique, required)                   │ │
│  │  │  ├─ password (String, hashed, required)                │ │
│  │  │  ├─ phone (String, validated)                          │ │
│  │  │  ├─ role (enum: patient/doctor/admin)                  │ │
│  │  │  ├─ avatar (String, optional)                          │ │
│  │  │  └─ isActive (Boolean)                                 │ │
│  │  │                                                         │ │
│  │  └─ Doctor Model                                          │ │
│  │     ├─ user (Reference to User)                           │ │
│  │     ├─ specialization (String, required)                  │ │
│  │     ├─ experience (Number)                                │ │
│  │     ├─ bio (String)                                       │ │
│  │     ├─ consultationFee (Number)                           │ │
│  │     ├─ availability (Array of slots)                      │ │
│  │     ├─ isApproved (Boolean)                               │ │
│  │     └─ rating (Number)                                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                          ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Database Layer                                            │ │
│  │  MongoDB Atlas Cloud Database                              │ │
│  │  Collections:                                              │ │
│  │  ├─ users        (All registered users)                    │ │
│  │  ├─ doctors      (Doctor profiles)                         │ │
│  │  ├─ appointments (Booking records)                         │ │
│  │  └─ reviews      (User reviews)                            │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. User Registration Flow

```
┌─────────────────┐
│  User Fill Form │
│  (Register.jsx) │
└────────┬────────┘
         │
         ├─ Frontend Validation
         │  ├─ Name not empty
         │  ├─ Valid email
         │  ├─ Password >= 6 chars
         │  └─ Passwords match
         │
         ↓
┌────────────────────────────────────────┐
│  dispatch(registerUser(formData))      │
│  (Redux Thunk Action)                  │
└────────┬───────────────────────────────┘
         │
         ├─ POST /api/auth/register
         │  Body: {name, email, password, phone, role}
         │
         ↓
┌────────────────────────────────────────┐
│  Backend: authController.register()    │
│  ├─ Validate input                     │
│  ├─ Check if email exists              │
│  ├─ Hash password with bcrypt          │
│  ├─ Create User in MongoDB             │
│  ├─ Generate JWT Token                 │
│  └─ Return {user, token}               │
└────────┬───────────────────────────────┘
         │
         ↓
┌────────────────────────────────────────┐
│  Frontend Receives Response             │
│  ├─ Save token to localStorage         │
│  ├─ Save user to localStorage          │
│  ├─ Update Redux state                 │
│  ├─ Show success toast                 │
│  └─ Redirect to dashboard              │
└────────────────────────────────────────┘
```

### 2. Doctor Login Flow

```
┌──────────────────────────┐
│ Doctor Fill Login Form   │
│ (DoctorLogin.jsx)        │
└────────┬─────────────────┘
         │
         ├─ Frontend Validation
         │  ├─ Email not empty
         │  └─ Password not empty
         │
         ↓
┌──────────────────────────────────────┐
│ dispatch(loginUser(credentials))     │
│ (Redux Thunk Action)                 │
└────────┬─────────────────────────────┘
         │
         ├─ POST /api/auth/login
         │  Body: {email, password}
         │
         ↓
┌──────────────────────────────────────┐
│ Backend: authController.login()      │
│ ├─ Find user by email                │
│ ├─ Compare password with bcrypt      │
│ ├─ Check if user is active           │
│ ├─ Generate JWT Token                │
│ └─ Return {user, token}              │
└────────┬─────────────────────────────┘
         │
         ↓
┌──────────────────────────────────────┐
│ Frontend Receives Response            │
│ ├─ Verify user.role === 'doctor'     │
│ ├─ Save token to localStorage        │
│ ├─ Update Redux state                │
│ ├─ Show success toast                │
│ └─ Redirect to /doctor/dashboard     │
└──────────────────────────────────────┘
```

### 3. API Request with JWT Token Flow

```
┌─────────────────────────┐
│ Frontend API Call       │
│ doctorAPI.getDoctor(id) │
└────────┬────────────────┘
         │
         ↓
┌──────────────────────────────────────┐
│ Axios Instance                       │
│ (src/services/api.js)                │
└────────┬─────────────────────────────┘
         │
         ├─ Request Interceptor
         │  ├─ Get token from localStorage
         │  ├─ Add header:
         │  │  Authorization: Bearer {token}
         │  └─ Send request
         │
         ↓
┌──────────────────────────────────────┐
│ Backend Express Server               │
│ POST /api/doctors/:id                │
└────────┬─────────────────────────────┘
         │
         ├─ Middleware Chain
         │  ├─ CORS check ✓
         │  ├─ Body Parser ✓
         │  └─ authMiddleware
         │     ├─ Extract token from header
         │     ├─ Verify JWT signature
         │     ├─ Set req.user = decoded
         │     └─ Call next()
         │
         ↓
┌──────────────────────────────────────┐
│ Controller Action                    │
│ doctorController.getDoctor()         │
│ ├─ Query MongoDB for doctor          │
│ ├─ Populate user reference           │
│ └─ Return doctor object              │
└────────┬─────────────────────────────┘
         │
         ↓
┌──────────────────────────────────────┐
│ Response Sent to Frontend            │
│ {                                    │
│   success: true,                     │
│   message: "Doctor retrieved",       │
│   data: { doctor: {...} }            │
│ }                                    │
└────────┬─────────────────────────────┘
         │
         ├─ Response Interceptor
         │  ├─ Check status code
         │  ├─ If 401: Clear storage & logout
         │  └─ Extract response.data
         │
         ↓
┌──────────────────────────────────────┐
│ Component Updates with Data          │
│ setState(doctor)                     │
└──────────────────────────────────────┘
```

## Authentication & Security Flow

```
┌─────────────────────────────────────────────────────────┐
│         AUTHENTICATION & SECURITY ARCHITECTURE          │
└─────────────────────────────────────────────────────────┘

1. PASSWORD HASHING (During Registration)
   ┌─ Plain Password ───┐
   │ "password123"      │
   └─────┬──────────────┘
         │
         ├─ bcryptjs Hash Function
         │  ├─ Salt: 10 rounds
         │  └─ Generate: $2a$10$...
         │
         ↓
   ┌──────────────────────────────────────┐
   │ Hashed Password Stored in DB         │
   │ "$2a$10$5.f9p8Z..." (never readable)│
   └──────────────────────────────────────┘

2. TOKEN GENERATION (After Login)
   ┌──────────────────┐
   │ User ID          │
   │ User Role        │
   │ Timestamp        │
   │ Secret Key       │
   └────────┬─────────┘
            │
            ├─ JWT Sign with Secret
            │  jwt.sign(payload, JWT_SECRET, {expiresIn: '7d'})
            │
            ↓
   ┌──────────────────────────────────────────────────────┐
   │ JWT Token Generated                                  │
   │ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyM │
   │ zQ1NjciLCJyb2xlIjoiZG9jdG9yIn0.abcdef...           │
   │                                                      │
   │ Header.Payload.Signature (3 parts separated by .)   │
   └──────────────────────────────────────────────────────┘

3. TOKEN VERIFICATION (On Each Request)
   ┌──────────────────────────────────────────────┐
   │ Request Headers                              │
   │ Authorization: Bearer {JWT_TOKEN}            │
   └────────┬─────────────────────────────────────┘
            │
            ├─ Extract token from header
            │  authMiddleware.js
            │
            ├─ jwt.verify(token, JWT_SECRET)
            │  ├─ Check signature validity
            │  ├─ Check expiration
            │  └─ Decode payload
            │
            ↓
   ┌──────────────────────────────────────────────┐
   │ Token Valid?                                 │
   └────────┬──────────────────┬──────────────────┘
            │ YES              │ NO
            ↓                  ↓
     ┌─────────────┐    ┌──────────────────────┐
     │ Set req.user│    │ Return 401 Error     │
     │ Continue ✓  │    │ "Invalid Token"      │
     └─────────────┘    │ Clear localStorage   │
                        │ Auto Logout ✓        │
                        └──────────────────────┘

4. ROLE-BASED ACCESS CONTROL (RBAC)
   ┌──────────────────────┐
   │ User Authenticated?  │
   └────────┬─────────────┘
            │
            ├─ authMiddleware ✓
            │  req.user.id exists
            │
            ↓
   ┌──────────────────────────────────────┐
   │ Admin-Only Route?                    │
   │ (e.g., /doctors/approve/:id)         │
   └────────┬─────────────────────────────┘
            │
            ├─ adminMiddleware
            │  req.user.role === 'admin' ?
            │
            ├─ YES: Allow ✓
            ├─ NO: Return 403 "Forbidden"
            │
            ↓
   ┌──────────────────────────────────────┐
   │ Proceed to Controller Action         │
   │ Execute business logic               │
   └──────────────────────────────────────┘
```

## Database Schema Relationships

```
┌──────────────────────┐
│      USERS           │
├──────────────────────┤
│ _id (ObjectId) ◄────┐│
│ name (String)       ││
│ email (String)      ││
│ phone (String)      ││
│ password (String)   ││
│ role (String)       ││
│ isActive (Boolean)  ││
│ avatar (String)     ││
│ createdAt           ││
│ updatedAt           ││
└──────────────────────┘
         ▲
         │
         │ 1:1
         │
         │
┌────────┴──────────────┐
│     DOCTORS           │
├──────────────────────┤
│ _id (ObjectId)       │
│ user (Ref to User) ──┘
│ specialization       │
│ experience           │
│ bio                  │
│ consultationFee      │
│ availability[]       │
│ isApproved           │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘
         ▲
         │
         │ 1:Many
         │
         │
┌────────┴──────────────────┐
│   APPOINTMENTS            │
├───────────────────────────┤
│ _id (ObjectId)            │
│ patient (Ref to User)     │
│ doctor (Ref to Doctor)    │
│ appointmentDate           │
│ appointmentTime           │
│ status                    │
│ notes                     │
│ createdAt                 │
│ updatedAt                 │
└───────────────────────────┘
```

## Security Features Implemented

```
✅ Password Security
   ├─ Bcryptjs hashing (10 salt rounds)
   ├─ Never stored in plain text
   ├─ Never sent over network
   └─ Verified during login

✅ JWT Token Security
   ├─ Signed with JWT_SECRET
   ├─ 7-day expiration
   ├─ Verified on each request
   ├─ Automatically injected in headers
   └─ Automatically cleared on 401

✅ CORS Protection
   ├─ Only localhost:5173 allowed
   ├─ Credentials enabled
   ├─ Specific methods allowed
   └─ Specific headers allowed

✅ Middleware Security
   ├─ Helmet for security headers
   ├─ Body parser limits (10mb)
   ├─ Request logging (Morgan)
   └─ Error handling middleware

✅ Role-Based Access Control
   ├─ Patient, Doctor, Admin roles
   ├─ authMiddleware for users
   ├─ adminMiddleware for admins
   └─ Controller-level checks

✅ Data Validation
   ├─ Frontend validation
   ├─ Backend schema validation
   ├─ Email format validation
   ├─ Phone format validation
   └─ Password strength validation
```

---

**Last Updated:** January 7, 2026
**Architecture Status:** ✅ Production Ready
