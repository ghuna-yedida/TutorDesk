# TutorDesk

TutorDesk is a product-quality, frontend-only SaaS demonstration for tuition and coaching centre management.

## Features
- Role-based owner, tutor, student and parent experiences
- Students, guardians, tutors, classes and enrolments
- Timetable and attendance
- Monthly fee obligations and simulated payments
- Homework submissions and feedback
- Examinations and published results
- Reports, CSV export and announcements
- Persistent browser demo data with reset

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS, Zustand, Recharts and Lucide React.

## Local setup
```bash
npm install
npm run dev
```

Open `http://localhost:3000` and choose a demo role.

## Scripts
- `npm run dev` - start development server
- `npm run build` - production build
- `npm run lint` - run lint
- `npm run start` - run production server
- `npm run test:unit` - run Vitest unit and integration tests
- `npm run test:coverage` - run coverage
- `npm run test:e2e` - run Playwright browser tests
- `npm run test:all` - run unit and browser suites

For browser setup, run `npx playwright install chromium firefox webkit`. Full QA documentation is in [docs/QUALITY_ASSURANCE.md](docs/QUALITY_ASSURANCE.md).

## Deployment
Deploy the repository to Vercel as a Next.js project. No environment variables or backend services are required.
