# TechStore Checkout

Developed by David Barrera

Full stack application for purchasing technology products with credit card payments, transaction management and stock control.

## Live application

- Frontend: https://techstore-web-n6kn.onrender.com
- Backend: https://techstore-checkout.onrender.com/api/products
- Swagger: https://techstore-checkout.onrender.com/api/docs

## Technologies

- Frontend: React, TypeScript, Redux Toolkit, Axios and Vite.
- Backend: NestJS, TypeScript, TypeORM and PostgreSQL.
- Testing: Jest.
- Deployment: Render and Neon.

## Local setup

Requirements: Node.js 22, npm and Docker.

Configure the environment variables using the `.env.example` files.

Start PostgreSQL from the root directory:

```bash
docker compose up -d
```

Backend:

```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Architecture

The backend uses Hexagonal Architecture, Ports and Adapters, and Railway Oriented Programming (ROP).

The frontend uses Redux Toolkit for checkout state management and sessionStorage for transaction recovery.

## Data model

- Products: id, name, description, price, stock and image.
- Customers: id, full name, email and phone number.
- Transactions: id, product_id, customer_id, reference, amounts, status and delivery information.
- Deliveries: id, transaction_id and status.

Each transaction belongs to a customer and a product. Approved transactions generate a delivery and update product stock.

## Tests

- Backend: 47 tests passed, 84.10% line coverage.
- Frontend: 34 tests passed, 89.25% line coverage.

Run `npm run test:cov` in each project to check test coverage.

Coverage excludes backend module configuration, entry point, data source and migrations, as well as frontend entry point and type definitions.

## Notes

- Payments run in Sandbox mode using test cards.
- The API uses HTTPS, Helmet, CORS and request validation.
- Credit card details are not stored.
- The backend may take longer to respond after inactivity due to free hosting limitations.
- Uncertain payments without a provider transaction ID require manual reconciliation.
