import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all interviews (role-based)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let interviews;

    if (req.userRole === 'ADMIN') {
      interviews = await prisma.interview.findMany({
        include: {
          candidate: { select: { id: true, name: true, email: true } },
          interviewer: { select: { id: true, name: true, email: true } },
          template: true,
          questions: { include: { answer: true } },
          feedback: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (req.userRole === 'INTERVIEWER') {
      interviews = await prisma.interview.findMany({
        where: { interviewerId: req.userId },
        include: {
          candidate: { select: { id: true, name: true, email: true } },
          template: true,
          questions: { include: { answer: true } },
          feedback: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      interviews = await prisma.interview.findMany({
        where: { candidateId: req.userId },
        include: {
          interviewer: { select: { id: true, name: true, email: true } },
          template: true,
          questions: { include: { answer: true } },
          feedback: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    res.json(interviews);
  } catch (error) {
    console.error('Get interviews error:', error);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
});

// Get single interview
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const interview = await prisma.interview.findUnique({
      where: { id: req.params.id },
      include: {
        candidate: { select: { id: true, name: true, email: true, profile: true } },
        interviewer: { select: { id: true, name: true, email: true } },
        template: true,
        questions: {
          include: { answer: true },
          orderBy: { order: 'asc' },
        },
        feedback: true,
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

    res.json(interview);
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
});

// Create interview (candidate starts interview)
router.post('/', authenticate, authorize('CANDIDATE', 'ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { templateId } = req.body;

    const template = await prisma.interviewTemplate.findUnique({
      where: { id: templateId },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const interview = await prisma.interview.create({
      data: {
        candidateId: req.userId!,
        templateId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
        questions: {
          create: template.questions.map((q) => ({
            text: q.text,
            difficulty: q.difficulty,
            order: q.order,
            category: q.category,
          })),
        },
      },
      include: {
        template: true,
        questions: { orderBy: { order: 'asc' } },
      },
    });

    res.status(201).json(interview);
  } catch (error) {
    console.error('Create interview error:', error);
    res.status(500).json({ error: 'Failed to create interview' });
  }
});

// Assign interviewer (admin only)
router.patch('/:id/assign', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { interviewerId } = req.body;

    const interview = await prisma.interview.update({
      where: { id: req.params.id },
      data: { interviewerId },
      include: {
        candidate: { select: { id: true, name: true, email: true } },
        interviewer: { select: { id: true, name: true, email: true } },
      },
    });

    res.json(interview);
  } catch (error) {
    console.error('Assign interviewer error:', error);
    res.status(500).json({ error: 'Failed to assign interviewer' });
  }
});

// Complete interview
router.patch('/:id/complete', authenticate, async (req: AuthRequest, res) => {
  try {
    const interview = await prisma.interview.findUnique({
      where: { id: req.params.id },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    if (interview.candidateId !== req.userId && req.userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.interview.update({
      where: { id: req.params.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({ error: 'Failed to complete interview' });
  }
});

export default router;

