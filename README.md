# 🎬 Movie Ticket Booking System

A complete, production-ready microservice-based movie ticket booking application built with Python FastAPI, React.js, and MongoDB.

## 🏗️ Architecture Overview

This project implements a **microservices architecture** with the following components:

- **User Service** - User authentication and profile management
- **Movie Service** - Movie and cinema information management
- **Booking Service** - Ticket booking with ACID transactions
- **Frontend** - React.js single-page application
- **Database** - MongoDB with data validation and indexing

## 🚀 Features

### Backend Services
- **JWT Authentication** with secure password hashing
- **RESTful APIs** following OpenAPI standards
- **MongoDB ACID Transactions** for booking operations
- **CORS Support** for cross-origin requests
- **Health Check Endpoints** for monitoring
- **Data Validation** with Pydantic models

### Frontend Application
- **Responsive Design** with Tailwind CSS
- **Client-side Routing** with React Router
- **State Management** with React Context
- **Real-time Updates** for seat availability
- **Mobile-First** user interface

### Security Features
- **Password Hashing** with bcrypt
- **JWT Token Authentication**
- **Input Validation** and sanitization
- **CORS Configuration** for security

## 🛠️ Technology Stack

### Backend
- **Python 3.11** - Core runtime
- **FastAPI** - Modern web framework
- **PyMongo** - MongoDB driver
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Pydantic** - Data validation

### Frontend
- **React 18** - UI framework
- **Tailwind CSS** - Styling framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **MongoDB 6.0** - NoSQL database
- **Nginx** - Web server for frontend

## 📁 Project Structure

```
movie-ticket-booking-system/
├── backend/
│   ├── user-service/          # User authentication service
│   │   ├── main.py           # FastAPI application
│   │   ├── requirements.txt  # Python dependencies
│   │   └── Dockerfile       # Container configuration
│   ├── movie-service/        # Movie management service
│   │   ├── main.py           # FastAPI application
│   │   ├── requirements.txt  # Python dependencies
│   │   └── Dockerfile       # Container configuration
│   └── booking-service/      # Booking management service
│       ├── main.py           # FastAPI application
│       ├── requirements.txt  # Python dependencies
│       └── Dockerfile       # Container configuration
├── frontend/                 # React.js application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Application pages
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API services
│   │   └── App.js           # Main application
│   ├── package.json         # Node.js dependencies
│   ├── Dockerfile           # Container configuration
│   └── nginx.conf           # Nginx configuration
├── docker-compose.yml        # Multi-container orchestration
├── mongo-init.js            # Database initialization
├── env.example              # Environment variables template
└── README.md                # This file
```

## 🚀 Quick Start

### Prerequisites
- **Docker** (version 20.10+)
- **Docker Compose** (version 2.0+)
- **Git** for cloning the repository

### 1. Clone the Repository
```bash
git clone <repository-url>
cd movie-ticket-booking-system
```

### 2. Environment Setup
```bash
# Copy environment template
cp env.example .env

# Edit .env file with your configuration
nano .env
```

### 3. Start the Application
```bash
# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **User Service API**: http://localhost:8001
- **Movie Service API**: http://localhost:8002
- **Booking Service API**: http://localhost:8003
- **MongoDB**: localhost:27017
- **MongoDB Express**: http://localhost:8081 (admin/admin123)

## 🔧 Development Setup

### Backend Development
```bash
# Navigate to service directory
cd backend/user-service

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run service
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Development
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

## 📚 API Documentation

### User Service Endpoints
- `POST /users/register` - User registration
- `POST /users/login` - User authentication
- `GET /users/me` - Get current user profile
- `GET /health` - Health check

### Movie Service Endpoints
- `GET /movies` - List all movies
- `GET /movies/{movie_id}` - Get movie details
- `GET /cinemas` - List all cinemas
- `GET /showtimes` - List showtimes with filtering
- `GET /showtimes/{showtime_id}/seats` - Get seat availability
- `POST /seed` - Seed sample data

### Booking Service Endpoints
- `POST /bookings` - Create new booking
- `GET /bookings/{booking_id}` - Get booking details
- `PUT /bookings/{booking_id}/cancel` - Cancel booking
- `GET /bookings` - Get user bookings

## 🗄️ Database Schema

### Collections
- **users** - User accounts and authentication
- **movies** - Movie information and metadata
- **cinemas** - Cinema locations and details
- **showtimes** - Movie screening schedules
- **bookings** - Ticket reservations and transactions

### Data Validation
- MongoDB schema validation for data integrity
- Pydantic models for API request/response validation
- Unique indexes on email and username fields

## 🐳 Docker Configuration

### Services
- **user-service**: Python FastAPI on port 8001
- **movie-service**: Python FastAPI on port 8002
- **booking-service**: Python FastAPI on port 8003
- **frontend**: React.js with Nginx on port 3000
- **mongodb**: MongoDB 6.0 on port 27017
- **mongo-express**: Database management UI on port 8081

### Networks
- **movie-booking-network**: Isolated bridge network for inter-service communication

### Volumes
- **mongodb_data**: Persistent storage for MongoDB data

## 🔒 Security Features

- **JWT Authentication** with configurable expiration
- **Password Hashing** using bcrypt
- **CORS Configuration** for cross-origin security
- **Input Validation** to prevent injection attacks
- **Environment Variables** for sensitive configuration

## 📊 Monitoring & Health Checks

Each service provides health check endpoints:
- `GET /health` - Returns service status and metadata
- MongoDB connection monitoring
- Service dependency checks

## 🚀 Deployment

### Production Considerations
1. **Environment Variables**: Update `.env` with production values
2. **SSL/TLS**: Configure HTTPS for production deployment
3. **Load Balancing**: Consider using Nginx or HAProxy
4. **Monitoring**: Implement logging and metrics collection
5. **Backup**: Configure MongoDB backup strategies

### Scaling
- **Horizontal Scaling**: Deploy multiple instances of each service
- **Database**: Consider MongoDB replica sets for high availability
- **Caching**: Implement Redis for session and data caching

## 🧪 Testing

### Backend Testing
```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

### Frontend Testing
```bash
# Run unit tests
npm test

# Run build test
npm run build
```

## 📝 API Examples

### User Registration
```bash
curl -X POST "http://localhost:8001/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

### User Login
```bash
curl -X POST "http://localhost:8001/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

### Create Booking
```bash
curl -X POST "http://localhost:8003/bookings" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "showtime_id": "showtime_uuid",
    "number_of_tickets": 2
  }'
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Review the Docker logs: `docker-compose logs [service-name]`
3. Verify environment configuration
4. Check MongoDB connection and data

## 🎯 Roadmap

- [ ] **Payment Integration** - Stripe/PayPal support
- [ ] **Email Notifications** - Booking confirmations
- [ ] **Admin Panel** - Movie and user management
- [ ] **Analytics Dashboard** - Booking statistics
- [ ] **Mobile App** - React Native version
- [ ] **Real-time Updates** - WebSocket integration
- [ ] **Multi-language Support** - Internationalization
- [ ] **Advanced Search** - Filtering and sorting

---

**Built with ❤️ for movie lovers everywhere! 🎬✨** 