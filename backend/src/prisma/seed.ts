import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mockinterview.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@mockinterview.com',
      password: adminPassword,
      role: 'ADMIN',
      profile: {
        create: {
          careerField: 'Technology',
          experienceLevel: 'Senior',
        },
      },
    },
  });

  // Create interviewer users
  const interviewerPassword = await bcrypt.hash('interviewer123', 10);
  const interviewer1 = await prisma.user.upsert({
    where: { email: 'interviewer1@mockinterview.com' },
    update: {},
    create: {
      name: 'John Interviewer',
      email: 'interviewer1@mockinterview.com',
      password: interviewerPassword,
      role: 'INTERVIEWER',
      profile: {
        create: {
          careerField: 'Software Engineering',
          experienceLevel: 'Senior',
          bio: 'Experienced software engineer with 10+ years in the industry',
          skills: ['JavaScript', 'React', 'Node.js', 'System Design'],
        },
      },
    },
  });

  const interviewer2 = await prisma.user.upsert({
    where: { email: 'interviewer2@mockinterview.com' },
    update: {},
    create: {
      name: 'Sarah Interviewer',
      email: 'interviewer2@mockinterview.com',
      password: interviewerPassword,
      role: 'INTERVIEWER',
      profile: {
        create: {
          careerField: 'Data Science',
          experienceLevel: 'Senior',
          bio: 'Data scientist specializing in machine learning',
          skills: ['Python', 'Machine Learning', 'Data Analysis'],
        },
      },
    },
  });

  // Create candidate user
  const candidatePassword = await bcrypt.hash('candidate123', 10);
  const candidate = await prisma.user.upsert({
    where: { email: 'candidate@mockinterview.com' },
    update: {},
    create: {
      name: 'Jane Candidate',
      email: 'candidate@mockinterview.com',
      password: candidatePassword,
      role: 'CANDIDATE',
      profile: {
        create: {
          careerField: 'Software Engineering',
          experienceLevel: 'Junior',
          bio: 'Aspiring software developer',
          skills: ['JavaScript', 'React'],
        },
      },
    },
  });

  // Create interview templates
  const frontendTemplate = await prisma.interviewTemplate.create({
    data: {
      title: 'Frontend Developer Interview',
      description: 'Comprehensive frontend development interview covering React, JavaScript, and web fundamentals',
      category: 'Frontend',
      difficulty: 'Medium',
      createdBy: admin.id,
      questions: {
        create: [
          {
            text: 'Explain the difference between let, const, and var in JavaScript.',
            difficulty: 'Easy',
            order: 1,
            category: 'JavaScript',
          },
          {
            text: 'What is the Virtual DOM and how does React use it?',
            difficulty: 'Medium',
            order: 2,
            category: 'React',
          },
          {
            text: 'How would you optimize a React application for performance?',
            difficulty: 'Hard',
            order: 3,
            category: 'React',
          },
          {
            text: 'Explain the concept of closures in JavaScript with an example.',
            difficulty: 'Medium',
            order: 4,
            category: 'JavaScript',
          },
          {
            text: 'What are the differences between CSS Grid and Flexbox? When would you use each?',
            difficulty: 'Medium',
            order: 5,
            category: 'CSS',
          },
        ],
      },
    },
  });

  const backendTemplate = await prisma.interviewTemplate.create({
    data: {
      title: 'Backend Developer Interview',
      description: 'Backend development interview covering Node.js, databases, and system design',
      category: 'Backend',
      difficulty: 'Medium',
      createdBy: admin.id,
      questions: {
        create: [
          {
            text: 'Explain the difference between SQL and NoSQL databases. When would you choose one over the other?',
            difficulty: 'Medium',
            order: 1,
            category: 'Database',
          },
          {
            text: 'What is RESTful API design? Explain the main principles.',
            difficulty: 'Easy',
            order: 2,
            category: 'API Design',
          },
          {
            text: 'How would you handle authentication and authorization in a Node.js application?',
            difficulty: 'Hard',
            order: 3,
            category: 'Security',
          },
          {
            text: 'Explain the concept of database indexing and its importance.',
            difficulty: 'Medium',
            order: 4,
            category: 'Database',
          },
          {
            text: 'How would you design a scalable system to handle millions of requests?',
            difficulty: 'Hard',
            order: 5,
            category: 'System Design',
          },
        ],
      },
    },
  });

  const fullstackTemplate = await prisma.interviewTemplate.create({
    data: {
      title: 'Full Stack Developer Interview',
      description: 'Comprehensive full-stack interview covering both frontend and backend technologies',
      category: 'Full Stack',
      difficulty: 'Hard',
      createdBy: admin.id,
      questions: {
        create: [
          {
            text: 'Walk me through how a web request flows from browser to server and back.',
            difficulty: 'Medium',
            order: 1,
            category: 'Web Fundamentals',
          },
          {
            text: 'How would you implement real-time features in a web application?',
            difficulty: 'Hard',
            order: 2,
            category: 'Real-time',
          },
          {
            text: 'Explain the concept of microservices architecture and its trade-offs.',
            difficulty: 'Hard',
            order: 3,
            category: 'Architecture',
          },
          {
            text: 'How would you ensure data consistency in a distributed system?',
            difficulty: 'Hard',
            order: 4,
            category: 'System Design',
          },
          {
            text: 'What strategies would you use to handle API rate limiting?',
            difficulty: 'Medium',
            order: 5,
            category: 'API Design',
          },
        ],
      },
    },
  });

  console.log('✅ Seeding completed!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin: admin@mockinterview.com / admin123');
  console.log('Interviewer: interviewer1@mockinterview.com / interviewer123');
  console.log('Candidate: candidate@mockinterview.com / candidate123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

