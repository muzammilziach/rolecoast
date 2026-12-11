# rolecoast

A job application tracker that keeps every posting, submitted document and next step in one place.

Job postings disappear and it's easy to forget which CV went where. rolecoast is built to answer both.

## Features

- Sign up, sign in, sign out and password reset
- End-to-end tests against an isolated test database
- Application tracking with a status timeline and board view
- CV and cover letter library, linked to each application
- Interviews, contacts, notes and reminders
- Search, filters and a dashboard

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | NestJS, TypeScript |
| Data | Supabase (Postgres, Auth, Storage) |
| Shared | Zod schemas, npm workspaces, Turborepo |

## Engineering decisions
- **One source of truth for data shapes:** frontend and backend share the same Zod schemas.
- **Defense in depth:** the API verifies each user's token, and Postgres row-level security restricts data to its owner.
- **Safe testing:** test scripts refuse to run against the production project.

## Getting started

Requires Node 24, npm 11 and a Supabase project.

1. Run `npm install`.
2. Copy each `.env.example` in `apps/web` (to `.env.local`) and `apps/api` (to `.env`), then add your Supabase values.
3. Run `npx supabase login` and `npx supabase link --project-ref <ref>`.
4. Run `npx supabase db push --remote`.
5. In Supabase, set the Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/confirm`.
6. Run `npm run dev`.

Web: http://localhost:3000. API: http://localhost:3001/api/v1

## Testing

End-to-end tests need a second Supabase project, never the production one.

1. Copy `apps/api/.env.test.example` to `apps/api/.env.test` and add the test project values, including `SUPABASE_TEST_DB_URL` (session pooler, port 5432, `sslmode=require`).
2. Run `npm run db:push:test` to apply migrations.
3. Stop any running web dev server, then run `npm run test:e2e -w api` and `npm run test:e2e -w web`.
