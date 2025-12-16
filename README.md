# Prepify - Mock Interview Platform

A complete end-to-end Mock Interview Web Platform built with React, TypeScript, Node.js, Express, and PostgreSQL. This platform helps users practice mock interviews internally with structured questions, text-based answers, and detailed feedback from interviewers.

**Developed by:** Hasnain Haider & Team  
**Team Members:** Abdul Salam, Hasnain Haider, Ahmad Hamza, Danal

## 🚀 Features

- **User Roles**: Candidate, Interviewer, and Admin
- **Interview Management**: Create, take, and review interviews
- **Feedback System**: Detailed scoring and feedback from interviewers
- **Progress Tracking**: View interview history and track improvement
- **Modern UI**: Glassmorphism design with dark/light mode and smooth animations
- **3D Effects**: Three.js powered hero section
- **Responsive Design**: Mobile and tablet friendly

## 🛠️ Tech Stack

### Frontend
- React 18 with Vite
- TypeScript
- Tailwind CSS
- Framer Motion (animations)
- Three.js (3D effects)
- React Router
- Zustand (state management)
- Axios (API calls)

### Backend
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- bcryptjs (password hashing)

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## 🔧 Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd interview
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

Environment variables (do not commit `.env` to git):

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mock_interview?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PASSWORD_RESET_SECRET="your-password-reset-secret-key"
APP_BASE_URL="http://localhost:3000"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

Initialize the database:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🗄️ Database Schema

- **User**: Authentication and user information
- **Profile**: User profile details (career field, experience level, skills)
- **InterviewTemplate**: Predefined interview templates
- **QuestionTemplate**: Questions for templates
- **Interview**: Interview instances
- **Question**: Questions for interviews
- **Answer**: Candidate answers
- **Feedback**: Interviewer feedback and scores

## 👥 Default Users

After seeding, you can login with:

- **Admin**: `admin@mockinterview.com` / `admin123`
- **Interviewer**: `interviewer1@mockinterview.com` / `interviewer123`
- **Candidate**: `candidate@mockinterview.com` / `candidate123`

## 📱 Pages Overview

### Public Pages
- Landing Page (with 3D hero)
- How It Works
- Login
- Register

### Candidate Pages
- Dashboard
- Start Interview
- Interview Session
- Interview Summary
- Interview History
- Profile Settings

### Interviewer Pages
- Dashboard
- Interview Review
- Feedback Submission

### Admin Pages
- Dashboard
- User Management
- Template Management
- Interview Assignment

## 🚀 Deployment to Vercel

### Backend Deployment

1. **Prepare Backend for Vercel**

Create `vercel.json` in the backend directory:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/server.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/server.ts"
    }
  ],
  "env": {
    "DATABASE_URL": "@database_url",
    "JWT_SECRET": "@jwt_secret"
  }
}
```

2. **Deploy Backend**

```bash
cd backend
vercel
```

3. **Set Environment Variables in Vercel Dashboard**
   - `DATABASE_URL`: Your PostgreSQL connection string (use a service like Supabase, Neon, or Railway)
   - `JWT_SECRET`: A secure random string
   - `NODE_ENV`: `production`

### Frontend Deployment

1. **Update API URL**

Update `frontend/.env.production`:

```env
VITE_API_URL=https://your-backend.vercel.app/api
```

2. **Deploy Frontend**

```bash
cd frontend
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

### Database Setup for Production

For production, use a managed PostgreSQL service:

- **Supabase**: https://supabase.com
- **Neon**: https://neon.tech
- **Railway**: https://railway.app

Update your `DATABASE_URL` in Vercel environment variables.

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Interviews
- `GET /api/interviews` - Get all interviews (role-based)
- `GET /api/interviews/:id` - Get single interview
- `POST /api/interviews` - Create interview
- `PATCH /api/interviews/:id/assign` - Assign interviewer (admin)
- `PATCH /api/interviews/:id/complete` - Complete interview

### Questions & Answers
- `GET /api/questions/interview/:interviewId` - Get questions
- `POST /api/answers` - Submit answer
- `GET /api/answers/question/:questionId` - Get answer

### Feedback
- `POST /api/feedback` - Submit feedback (interviewer)
- `GET /api/feedback/interview/:interviewId` - Get feedback

### Users & Templates
- `GET /api/users` - Get all users (admin)
- `GET /api/users/interviewers` - Get interviewers
- `PATCH /api/users/:id/role` - Update user role (admin)
- `PATCH /api/users/profile` - Update profile
- `GET /api/templates` - Get all templates
- `POST /api/templates` - Create template (admin)
- `PATCH /api/templates/:id` - Update template (admin)
- `DELETE /api/templates/:id` - Delete template (admin)

## 🎨 UI Features

- **Glassmorphism**: Modern glass-effect cards
- **Dark/Light Mode**: Toggle between themes
- **Smooth Animations**: Framer Motion transitions
- **3D Hero**: Three.js powered landing section
- **Responsive**: Mobile-first design
- **Progress Bars**: Animated progress indicators

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- CORS configuration

## 📦 Project Structure

```
interview/
├── backend/
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth middleware
│   │   ├── utils/        # Utilities
│   │   └── prisma/       # Seed script
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── store/        # State management
│   │   └── utils/        # Utilities
│   └── package.json
└── README.md
```

## 🧪 Development & Testing

### Backend Development

```bash
cd backend
npm run dev          # Start dev server
npm run build        # Build for production
npm run prisma:studio # Open Prisma Studio
```

To test the **forgot / reset password** feature in detail, see `RESET_PASSWORD_GUIDE.md`.

### Frontend Development

```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, email support@mockinterview.com or open an issue in the repository.

---

**Prepify** - Built with ❤️ by Hasnain Haider & Team (Abdul Salam, Hasnain Haider, Ahmad Hamza, Danal)

Using React, TypeScript, Node.js, and PostgreSQL

