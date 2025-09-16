# Debt Tracker (Angular + Node/TS + Prisma + Postgres + Redis)

## Stack

- API: Express + TypeScript, Prisma, JWT, Zod
- DB: Postgres (Docker)
- Cache: Redis (Docker) con fallback in-memory
- Web: Angular 17 + Angular Material

## Desarrollo (local)

1) Docker: `docker compose -f docker/docker-compose.yml up -d`
2) API:
`cd api`
`cp .env.example .env` # (si existiera)
`npx prisma migrate dev`
`npm run dev`
3) Web:
`cd ../web`
`npm start`
