# 🌍 LinguaLearn - Language Learning Platform

A modern, full-stack language learning application with gamification, speech recognition, and comprehensive progress tracking. Built with React.js frontend and Node.js backend following minimalist design principles.

## 🎯 **Latest Updates**

- ✅ **About Page Added:** Comprehensive information about platform features and technology
- ✅ **UI Improvements:** Simplified auth pages, clean navigation, professional styling
- ✅ **Color Scheme Standardized:** Quiz (green), Speech (blue), Progress (purple)
- ✅ **Security Implementation:** Production-ready security measures
- ✅ **Development Ready:** Complete full-stack implementation

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (running on localhost:27017)
- **Git** (for version control)

### 🎯 One-Click Setup

**Windows Users:**

```bash
# Double-click the batch file
start-servers.bat
```

**Linux/Mac Users:**

```bash
# Make executable and run
chmod +x start-servers.sh
./start-servers.sh
```

### 📱 Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Database:** MongoDB (localhost:27017)

### 🔐 Demo Accounts

| User Type       | Email              | Password      | Features            |
| --------------- | ------------------ | ------------- | ------------------- |
| **Test User**   | test@example.com   | password123   | Basic functionality |
| **Master User** | master@example.com | masterpass123 | All levels unlocked |

---

## 🏗️ Manual Setup (Alternative)

### 1. Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd Major

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Configuration

Create environment variables for the backend server (see backend directory for template files).

### 3. Database Setup

```bash
# Start MongoDB service
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Seed the database with sample data
cd backend
node scripts/seedAll.js
```

### 4. Run Servers

**Terminal 1 (Backend):**

```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 (Frontend):**

```bash
cd frontend
npm start
# App opens on http://localhost:3000
```

### 5. Development Workflow

#### Common Development Tasks

```bash
# Seed/Reseed Database (run from backend folder)
cd backend
node scripts/seedAll.js

# Start Backend Development Server
cd backend
npm run dev  # Uses nodemon for auto-restart

# Start Frontend Development Server
cd frontend
npm start    # Opens browser automatically

# Run Tests
cd frontend && npm test  # Frontend tests
cd backend && npm test   # Backend tests
```

#### Multiple Terminal Workflow

Since the project doesn't include IDE-specific task configurations, you'll need multiple terminal windows:

1. **Terminal 1:** Backend server (`cd backend && npm start`)
2. **Terminal 2:** Frontend server (`cd frontend && npm start`)
3. **Terminal 3:** Database operations, testing, and git commands

---

## 🎯 Project Structure

```
Major/
├── frontend/                # React.js Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   │   ├── Home/       # Landing page with features
│   │   │   ├── About/      # Platform information page
│   │   │   ├── Auth/       # Login/Register pages
│   │   │   ├── Dashboard/  # User dashboard
│   │   │   ├── Quiz/       # Text quiz interface
│   │   │   ├── SpeakingPractice/ # Speech recognition
│   │   │   ├── Progress/   # Progress tracking
│   │   │   └── Profile/    # User profile management
│   │   ├── context/        # React Context (Auth, etc.)
│   │   ├── services/       # API service layer
│   │   └── __tests__/      # Component tests
│   ├── public/             # Static assets & images
│   └── package.json        # Frontend dependencies
│
├── backend/                # Node.js + Express Backend
│   ├── routes/             # API route handlers
│   ├── models/             # MongoDB/Mongoose models
│   ├── middleware/         # Authentication & validation
│   ├── scripts/            # Database seeding scripts
│   ├── utils/              # Utility functions
│   └── server.js           # Express server setup
│
├── .gitignore              # Git ignore file
├── start-servers.bat       # Windows server launcher
└── start-servers.sh        # Linux/Mac server launcher
└── README.md              # This file
```

---

## ✨ Features Implemented

### 🎯 **Complete Learning System**

- **Text Quizzes:** Multiple-choice questions with real-time feedback
- **Speech Practice:** Voice recognition with pronunciation scoring
- **Progress Tracking:** Detailed analytics and achievement system
- **User Profiles:** Customizable profiles with avatar support
- **Streak System:** Daily learning motivation and rewards

### 🔐 **Authentication & Security**

- **JWT Authentication:** Secure token-based authentication
- **Password Security:** bcrypt hashing with salt rounds
- **Input Validation:** Comprehensive validation and sanitization
- **Rate Limiting:** API protection against abuse
- **CORS & Security Headers:** Production-ready security

### 🎮 **Gamification Features**

- **Level Progression:** Beginner → Intermediate → Advanced → Master
- **Completion Tracking:** Quiz and speech completion per level
- **Streak Counters:** Daily practice motivation
- **Achievements:** Progress milestones and badges
- **Leaderboard Ready:** Score tracking and user rankings

### 🌐 **Multi-Language Support**

- **Languages:** Spanish, French, German (extensible)
- **Difficulty Levels:** Progressive learning system
- **Content Categories:** Vocabulary, Grammar, Pronunciation
- **Adaptive Learning:** Level-appropriate content delivery

### 📱 **User Experience**

- **Responsive Design:** Works on all devices and screen sizes
- **Minimalist UI:** Clean, distraction-free interface following KISS principles
- **Real-time Feedback:** Instant results and scoring with encouraging messages
- **Progress Visualization:** Charts, bars, and visual indicators for achievement tracking
- **Accessibility:** Screen reader and keyboard navigation support
- **About Page:** Comprehensive platform information and feature descriptions

### 🎯 **Learning Features**

- **Adaptive Learning:** Questions adjust to user performance and progress
- **Speech Recognition:** Browser-based voice input with pronunciation scoring
- **Multi-modal Learning:** Text quizzes, audio exercises, and interactive content
- **Cultural Context:** Language learning with cultural education integration
- **Immediate Feedback:** Real-time corrections and explanations for mistakes

---

## 🛠️ Technical Stack

### **Frontend**

- **React.js 18** - Modern component architecture
- **React Router 6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client for API calls
- **Context API** - State management
- **Speech Recognition API** - Browser-based voice input

### **Backend**

- **Node.js + Express** - RESTful API server
- **MongoDB + Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **express-validator** - Input validation
- **helmet + cors** - Security middleware

### **Development Tools**

- **Jest** - Testing framework
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Development server
- **Git** - Version control

---

## 📊 API Endpoints

### Public Routes

```
GET  /                     # Home page with features overview
GET  /about                # About page with platform information
GET  /login                # User login page
GET  /register             # User registration page
```

### Authentication

```
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
GET  /api/auth/me         # Get current user
PUT  /api/auth/profile    # Update profile
POST /api/auth/logout     # User logout
```

### Questions & Quizzes

```
GET  /api/questions/text        # Get text questions
GET  /api/questions/audio       # Get audio questions
POST /api/questions/text/:id/submit    # Submit text answer
POST /api/questions/audio/:id/submit   # Submit speech answer
GET  /api/questions/languages   # Available languages
```

### User Management

```
GET  /api/users/profile         # Get user profile
PUT  /api/users/profile         # Update profile
PUT  /api/users/completion      # Update completion status
GET  /api/users/eligible-levels # Get accessible levels
```

---

## 🧪 Testing

### Run Frontend Tests

```bash
cd frontend
npm test
```

### Run Backend Tests

```bash
cd backend
npm test
```

### Manual Testing

1. **Registration:** Create new account with validation
2. **Login:** Test authentication and token handling
3. **Quiz Flow:** Complete text and audio questions
4. **Progress Tracking:** Verify completion and level unlocks
5. **Profile Updates:** Test avatar and bio updates

---

## 🚀 Deployment

### Build Commands

```bash
# Build frontend for production
cd frontend
npm run build

# Start production server
cd backend
npm run start
```

---

## License

This project is for educational purposes. See LICENSE file for details.

---

## 🆘 Troubleshooting

### Common Issues

**MongoDB Connection Failed:**

```bash
# Windows
net start MongoDB
# or manually:
mongod --dbpath=C:\data\db

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**Port Already in Use:**

```bash
# Find and kill process using port
# Windows
netstat -ano | findstr :3000
taskkill /PID <process-id> /F

# Mac/Linux
lsof -ti:3000 | xargs kill
```

**Module Not Found:**

```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Speech Recognition Not Working:**

- Use Chrome/Edge browser (best support)
- Allow microphone permissions
- Use HTTPS in production

### Support

For issues or questions, please check the troubleshooting guide above or create an issue in the repository.

---

## 🤝 Contributing

### Development Setup

1. **Clone the repository** and install dependencies
2. **Configure environment variables** in both frontend and backend
3. **Use any modern code editor** (VS Code, WebStorm, Atom, etc.)
4. **Follow the coding standards** outlined in the documentation

### Code Quality

- **ESLint** and **Prettier** configurations included
- **Git ignore** file configured for common development artifacts
- **Consistent naming** and **modular architecture**
- **Test your changes** before submitting

### Project Structure

The project uses a clean, organized structure with proper separation of concerns. IDE-specific files are ignored via .gitignore for better collaboration.

---

**🌟 Happy Learning with LinguaLearn! 🌟**
