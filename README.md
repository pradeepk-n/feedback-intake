# Feedback Intake Service

Users submit freeform feedback. An AI model extracts a structured summary,
the service validates it against a Zod contract, stores it, and exposes it
through a typed API and a small React dashboard.

## Structure
- `apps/api`: NestJS API (Zod contract, extractor, validation gate)
- `apps/web`: React + Vite + MUI dashboard
- `infra`: AWS CDK stack (described only, never deployed)
- `PLAN.md`, `HARDENING.md`, `DECISIONS.md`

## Prerequisites
Node.js LTS and npm.

## Run locally (Windows PowerShell)

Install dependencies once:

    cd apps\api
    npm install
    cd ..\web
    npm install
    cd ..\..

Terminal 1, the API (http://localhost:3000):

    cd apps\api
    $env:AI_MODE="mock"
    npm run start:dev

Terminal 2, the dashboard (http://localhost:5173):

    cd apps\web
    npm run dev

macOS/Linux: set the variable with `AI_MODE=mock npm run start:dev`.

## Run the tests

    cd apps\api
    npm run test:e2e

Test names start with the scenario id (S1-S5, H1) from `PLAN.md`.

## What is stubbed or fake
- **Mock AI:** without `ANTHROPIC_API_KEY`, or with `AI_MODE=mock`, a
  keyword-based `MockExtractor` is used. It is not a real model.
- **Real AI (optional):** set `ANTHROPIC_API_KEY` (and optionally
  `ANTHROPIC_MODEL`) and unset `AI_MODE` to use the real model.
- **Storage:** in-memory, so data is lost on restart.
- **Infrastructure:** `cd infra && npx cdk synth` only. It is never deployed.
  The Lambda code folder (`apps/api/dist-lambda`) is a placeholder stub.

## API
- `POST /feedback` with `{ "text": "..." }` returns the record (201)
- `GET /feedback` lists records, newest first
- `GET /feedback/:id` returns one record or 404

Errors: 400 `VALIDATION_FAILED`, 404 `NOT_FOUND`, 502 `MODEL_OUTPUT_INVALID`,
502 `MODEL_UNAVAILABLE`.