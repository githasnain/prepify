import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import interviewRoutes from './routes/interviews';
import questionRoutes from './routes/questions';
import answerRoutes from './routes/answers';
import feedbackRoutes from './routes/feedback';
import userRoutes from './routes/users';
import templateRoutes from './routes/templates';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Prepify API',
    version: '1.0.0',
    status: 'running',
    developedBy: 'Hasnain Haider & Team',
    team: ['Abdul Salam', 'Hasnain Haider', 'Ahmad Hamza', 'Danal'],
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      interviews: '/api/interviews',
      questions: '/api/questions',
      answers: '/api/answers',
      feedback: '/api/feedback',
      users: '/api/users',
      templates: '/api/templates',
    },
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/users', userRoutes);
app.use('/api/templates', templateRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Prepify API is running' });
});

// Export for Vercel
export default app;

// Start server only if not in Vercel environment
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

