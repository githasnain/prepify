import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get questions for an interview
router.get('/interview/:interviewId', authenticate, async (req: AuthRequest, res) => {
  try {
    const interview = await prisma.interview.findUnique({
      where: { id: req.params.interviewId },
      include: {
        candidate: true,
        interviewer: true,
      },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Check access
    if (
      req.userRole !== 'ADMIN' &&
      interview.candidateId !== req.userId &&
      interview.interviewerId !== req.userId
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const questions = await prisma.question.findMany({
      where: { interviewId: req.params.interviewId },
      include: { answer: true },
      orderBy: { order: 'asc' },
    });

    res.json(questions);
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

export default router;

