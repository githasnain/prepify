import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all users (admin only)
router.get('/', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { profile: true },
      orderBy: { createdAt: 'desc' },
    });

    // Remove passwords
    const safeUsers = users.map(({ password, ...user }) => user);

    res.json(safeUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get interviewers (for assignment)
router.get('/interviewers', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const interviewers = await prisma.user.findMany({
      where: { role: 'INTERVIEWER' },
      include: { profile: true },
      select: {
        id: true,
        name: true,
        email: true,
        profile: true,
        createdAt: true,
      },
    });

    res.json(interviewers);
  } catch (error) {
    console.error('Get interviewers error:', error);
    res.status(500).json({ error: 'Failed to fetch interviewers' });
  }
});

// Update user role (admin only)
router.patch('/:id/role', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { role } = req.body;

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      include: { profile: true },
    });

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Update profile
router.patch('/profile', authenticate, async (req: AuthRequest, res) => {
  try {
    const { careerField, experienceLevel, bio, skills } = req.body;

    const profile = await prisma.profile.upsert({
      where: { userId: req.userId! },
      update: {
        careerField,
        experienceLevel,
        bio,
        skills: skills || [],
      },
      create: {
        userId: req.userId!,
        careerField,
        experienceLevel,
        bio,
        skills: skills || [],
      },
    });

    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;

