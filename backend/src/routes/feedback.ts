import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Submit feedback
router.post('/', authenticate, authorize('INTERVIEWER', 'ADMIN'), async (req: AuthRequest, res) => {
  try {
    const {
      interviewId,
      communicationScore,
      technicalScore,
      confidenceScore,
      comments,
      strengths,
      improvements,
    } = req.body;

    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Check if user is the assigned interviewer
    if (interview.interviewerId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const overallScore =
      (communicationScore + technicalScore + confidenceScore) / 3;

    const feedback = await prisma.feedback.upsert({
      where: { interviewId },
      update: {
        communicationScore,
        technicalScore,
        confidenceScore,
        overallScore,
        comments,
        strengths: strengths || [],
        improvements: improvements || [],
      },
      create: {
        interviewId,
        communicationScore,
        technicalScore,
        confidenceScore,
        overallScore,
        comments,
        strengths: strengths || [],
        improvements: improvements || [],
      },
    });

    // Update interview status
    await prisma.interview.update({
      where: { id: interviewId },
      data: { status: 'REVIEWED' },
    });

    res.status(201).json(feedback);
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// Get feedback for an interview
router.get('/interview/:interviewId', authenticate, async (req: AuthRequest, res) => {
  try {
    const interview = await prisma.interview.findUnique({
      where: { id: req.params.interviewId },
      include: { feedback: true },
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

    res.json(interview.feedback);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

export default router;

