# NOVACART — Full-Stack E-Commerce Web Application

> Developed as part of the **Full Stack Development Internship at THIRANEX**.

NOVACART is a modern, responsive, production-oriented e-commerce platform featuring a curated customer storefront, backend-verified shopping cart and checkout, live 6-stage order tracking, and a completely separated Administrator Control Center with interactive analytics.

---

## Key Features

### Customer Storefront
- **Discovery & Merchandising:** Hero showcase, featured categories, trending products, best-sellers, special offers, new arrivals, testimonials, and newsletter subscription.
- **Advanced Product Catalog:** Keyword search, category filter, min/max price range, brand filter, minimum rating filter, stock availability toggle, sorting (price, newest, best rated, popularity), and pagination.
- **Product Details:** Multi-image gallery, discount breakdown, live stock status, technical specifications table, quantity selector, Buy Now shortcut, customer reviews, and related products.
- **Shopping Cart & Checkout:** Persistent database cart, stock-capped quantity controls, automatic subtotal/discount/shipping calculations (`FREE` over `$100`), saved address quick-picker, Cash on Delivery (`COD`), and clearly labeled Simulated Online Payment (`SIMULATED_ONLINE`).
- **Orders & Profile:** Order confirmation screen, full order history, visual 6-step tracking timeline (`Order Placed` → `Delivered`), eligible order cancellation with automatic inventory restoration, profile editing, password change, and address book management.

### Administrator Dashboard (`/admin`)
- **Executive Analytics:** Revenue, orders, customers, products, pending/delivered metrics, low-stock alerts, and interactive Recharts visualizations (Revenue Trend & Category Sales).
- **Product Management:** Create/edit/archive products, upload images (`multer` with type & size validation), manage discounts, stock, specs JSON, and visibility flags.
- **Category Management:** Create, edit, delete categories, and inspect assigned products.
- **Order Management:** Search/filter orders, update fulfillment stages and payment status, add tracking notes, and cancel orders with stock restoration.
- **Customer Management:** Search customers, view order history and lifetime spend, and activate/deactivate customer accounts.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router DOM, Redux Toolkit, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, Zod validation, Helmet, CORS, `express-rate-limit`, Multer |
| **Database** | PostgreSQL, Prisma ORM |
| **Testing** | Vitest, Supertest, React Testing Library |

---

## Project Structure

```text
novacart/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── render.yaml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── store/
│   │   ├── test/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── documentation/
│   ├── API.md
│   └── DATABASE_SETUP.md
├── .gitignore
├── package.json
└── README.md
```

---

## Database Schema Overview

NOVACART uses 11 relational PostgreSQL models managed via Prisma ORM:
1. `User` (roles: `CUSTOMER`, `ADMIN`)
2. `Address`
3. `Category`
4. `Product`
5. `Cart`
6. `CartItem`
7. `Order` (`PLACED`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`)
8. `OrderItem`
9. `Payment` (`COD`, `SIMULATED_ONLINE` | `PENDING`, `PAID`, `FAILED`, `REFUNDED`)
10. `Review`
11. `NewsletterSubscription`

See [DATABASE_SETUP.md](documentation/DATABASE_SETUP.md) for detailed instructions.

---

## Local Installation & Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure PostgreSQL & Environment Variables
Create a PostgreSQL database named `novacart`, then copy the example environment files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `backend/.env` with your PostgreSQL credentials (`DATABASE_URL`) and a strong `JWT_SECRET`.

### 3. Generate Prisma Client, Run Migrations & Seed Data
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```
The seed script populates **8 categories**, **32 products**, **1 admin account**, **3 customer accounts**, **reviews**, and **5 sample orders**.

### 4. Start PostgreSQL & Development Servers
If PostgreSQL is not already running in the background, start it first, then launch the backend and frontend from the project root:
```bash
# Optional — start/check local PostgreSQL 17 cluster
npm run db:start
npm run db:status

# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

---

## Sample Local Development Credentials

> **For local development and evaluation only.** Never use these credentials in production.

| Role | Email | Password |
| --- | --- | --- |
| **Administrator** | `admin@novacart.com` | `Admin@123456` |
| **Customer** | `aarav@example.com` | `Customer@123` |
| **Customer** | `priya@example.com` | `Customer@123` |
| **Customer** | `rahul@example.com` | `Customer@123` |

---

## API Documentation

Full endpoint reference is available in [documentation/API.md](documentation/API.md).

---

## Testing

Run backend unit & Supertest API integration tests:
```bash
npm run test:backend
```

Run frontend component tests:
```bash
npm run test:frontend
```

Build frontend for production verification:
```bash
npm run build:frontend
```

---

## Deployment Readiness

- **Frontend (Vercel):** Configured with `frontend/vercel.json` for SPA client-side routing rewrites. Set `VITE_API_URL` to your deployed backend `/api` URL.
- **Backend (Render):** Configured with `backend/render.yaml` (`npm install && npx prisma generate && npx prisma migrate deploy`, `npm start`, health check `/api/health`). Set `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL`.
- **Database:** Compatible with managed PostgreSQL providers (Render Postgres, Neon, Supabase, AWS RDS).

---

## Screenshots

- *Home Page Showcase & Category Navigation*
- *Catalog Filtering & Product Details*
- *Cart, Simulated Checkout & Live Order Timeline*
- *Admin Analytics Dashboard & Inventory Management*
