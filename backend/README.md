# Mock Interview Platform - Backend

Express.js backend API for the Mock Interview Platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/mock_interview?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
PORT=5000
NODE_ENV=development
```

3. Initialize database:
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

4. Start development server:
```bash
npm run dev
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run migrations
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio

## API Documentation

See main README.md for API endpoints.

