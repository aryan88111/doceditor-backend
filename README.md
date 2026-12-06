# Ajaia Docs — Backend (NestJS + Prisma + PostgreSQL)

## Prerequisites
- Node.js >= 20
- PostgreSQL database (local Docker or hosted Postgres)

## Setup & Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and set your `DATABASE_URL` and `JWT_SECRET`:
```bash
cp .env.example .env
```

*(Optional: If using Docker for local Postgres, run `docker compose up -d` from the project root.)*

### 3. Generate Prisma Client, Run Migrations & Seed Demo Users
```bash
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```

Seeded demo accounts (password: `ajaia123`):
- `alice@ajaia.dev`
- `bob@ajaia.dev`
- `carol@ajaia.dev`

### 4. Start the Backend Server
```bash
npm run dev
```
- API base URL: `http://localhost:3001/api`
- Swagger UI: `http://localhost:3001/api/docs`

## Useful Scripts
- `npm run build` — Compile NestJS TypeScript to `dist/`
- `npm run start:prod` — Run compiled production server (`node dist/main`)
- `npm test` — Run Jest unit tests
- `npm run openapi:export` — Export `openapi.json` for frontend Hey API codegen
# doceditor-backend
