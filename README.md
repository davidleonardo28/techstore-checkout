# TechStore Checkout

Full stack application for product checkout, credit card
payments and stock management.

## Tech Stack

- React and TypeScript
- Redux Toolkit
- NestJS
- PostgreSQL
- TypeORM
- Docker
- Jest

## Requirements

- Node.js 22
- npm
- Docker and Docker Compose

## Local setup

Copy .env.example to .env and configure the database credentials.

Start PostgreSQL:

    docker compose up -d

Start the backend:

    cd backend
    npm install
    npm run start:dev

Start the frontend in another terminal:

    cd frontend
    npm install
    npm run dev

## Local URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Database

PostgreSQL 17 running in Docker on port 5433.
