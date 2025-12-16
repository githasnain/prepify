import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all templates
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const templates = await prisma.interviewTemplate.findMany({
      include: {
        questions: { orderBy: { order: 'asc' } },
        creator: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(templates);
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Get single template
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const template = await prisma.interviewTemplate.findUnique({
      where: { id: req.params.id },
      include: {
        questions: { orderBy: { order: 'asc' } },
        creator: { select: { id: true, name: true } },
      },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

// Create template (admin only)
router.post('/', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { title, description, category, difficulty, questions } = req.body;

    const template = await prisma.interviewTemplate.create({
      data: {
        title,
        description,
        category,
        difficulty,
        createdBy: req.userId!,
        questions: {
          create: questions.map((q: any, index: number) => ({
            text: q.text,
            difficulty: q.difficulty || difficulty,
            order: q.order || index,
            category: q.category || category,
          })),
        },
      },
      include: {
        questions: { orderBy: { order: 'asc' } },
      },
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

// Update template (admin only)
router.patch('/:id', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { title, description, category, difficulty, questions } = req.body;

    // Delete existing questions
    await prisma.questionTemplate.deleteMany({
      where: { templateId: req.params.id },
    });

    const template = await prisma.interviewTemplate.update({
      where: { id: req.params.id },
      data: {
        title,
        description,
        category,
        difficulty,
        questions: {
          create: questions.map((q: any, index: number) => ({
            text: q.text,
            difficulty: q.difficulty || difficulty,
            order: q.order || index,
            category: q.category || category,
          })),
        },
      },
      include: {
        questions: { orderBy: { order: 'asc' } },
      },
    });

    res.json(template);
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

// Delete template (admin only)
router.delete('/:id', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    await prisma.interviewTemplate.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

export default router;

