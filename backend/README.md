# Medical Appointment Backend

Node.js Express backend for the Medical Appointment System built with MVC pattern using MongoDB and Mongoose.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection configuration
│   ├── models/
│   │   └── User.js              # User schema and model
│   ├── routes/
│   │   ├── authRoutes.js        # Authentication routes
│   │   ├── userRoutes.js        # User routes
│   │   ├── doctorRoutes.js      # Doctor routes
│   │   └── appointmentRoutes.js # Appointment routes
│   ├── controllers/
│   │   └── authController.js    # Authentication controller
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT authentication middleware
│   │   └── errorHandler.js      # Error handling middleware
│   ├── utils/
│   │   └── response.js          # Response utility functions
│   └── app.js                   # Express app configuration
├── server.js                    # Server entry point
├── package.json                 # Dependencies
├── .env.example                 # Environment variables example
└── README.md                    # This file
```

## Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your configuration:
   - `MONGODB_URI` - MongoDB connection string
   - `JWT_SECRET` - Secret key for JWT tokens
   - `PORT` - Server port (default: 5000)
   - `CLIENT_URL` - Frontend client URL

4. **Ensure MongoDB is running**
   ```bash
   # If using local MongoDB
   mongod
   ```

## Running the Server

**Development mode (with auto-reload)**
```bash
npm run dev
```

**Production mode**
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /api/health` - Check server status

### Authentication Routes (`/api/auth`)
- `POST /auth/register` - Register new user
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "password": "password123",
    "role": "patient"
  }
  ```
- `POST /auth/login` - Login user
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- `GET /auth/me` - Get current user (requires auth token)
- `PUT /auth/update` - Update user profile (requires auth token)

### User Routes (`/api/users`)
- To be implemented

### Doctor Routes (`/api/doctors`)
- To be implemented

### Appointment Routes (`/api/appointments`)
- To be implemented

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. 

**To use protected routes:**
1. Login to get a token
2. Include the token in the Authorization header:
   ```
   Authorization: Bearer <your_token_here>
   ```

## Features

- ✅ Express.js server setup
- ✅ MongoDB with Mongoose integration
- ✅ JWT authentication
- ✅ Error handling middleware
- ✅ CORS configuration
- ✅ Security headers with Helmet
- ✅ Request logging with Morgan
- ✅ Password hashing with bcryptjs
- ✅ Environment variable configuration
- ✅ MVC architecture pattern
- ⏳ User management (in progress)
- ⏳ Doctor management (in progress)
- ⏳ Appointment booking (in progress)

## Dependencies

### Production
- **express** - Web framework
- **mongoose** - MongoDB ODM
- **dotenv** - Environment variables
- **cors** - Cross-Origin Resource Sharing
- **helmet** - Security headers
- **morgan** - HTTP request logger
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **express-validator** - Input validation
- **multer** - File upload handling

### Development
- **nodemon** - Auto-reload server
- **jest** - Testing framework
- **supertest** - HTTP assertion library

## Error Handling

The application includes a centralized error handler that manages:
- Mongoose validation errors
- Duplicate key errors
- JWT errors
- Custom application errors
- Unhandled promise rejections

## Contributing

1. Follow the MVC pattern for new features
2. Add error handling to all async operations
3. Use meaningful commit messages
4. Update this README for significant changes

## License

ISC

## Support

For issues or questions, please open an issue in the repository.
