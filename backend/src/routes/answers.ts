import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Submit answer
router.post('/', authenticate, authorize('CANDIDATE', 'ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { questionId, answerText } = req.body;

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { interview: true },
    });

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check if candidate owns this interview
    if (question.interview.candidateId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Upsert answer
    const answer = await prisma.answer.upsert({
      where: { questionId },
      update: { answerText },
      create: {
        questionId,
        answerText,
      },
      include: { question: true },
    });

    res.json(answer);
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
});

// Get answer for a question
router.get('/question/:questionId', authenticate, async (req: AuthRequest, res) => {
  try {
    const question = await prisma.question.findUnique({
      where: { id: req.params.questionId },
      include: { interview: true, answer: true },
    });

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check access
    if (
      req.userRole !== 'ADMIN' &&
      question.interview.candidateId !== req.userId &&
      question.interview.interviewerId !== req.userId
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(question.answer);
  } catch (error) {
    console.error('Get answer error:', error);
    res.status(500).json({ error: 'Failed to fetch answer' });
  }
});

export default router;

