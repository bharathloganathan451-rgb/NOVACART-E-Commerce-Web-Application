# NOVACART PostgreSQL & Prisma Setup Guide

## 1. Prerequisites
- PostgreSQL 15+ installed locally or hosted (e.g., Neon, Supabase, Render PostgreSQL, Railway).
- Node.js 20+ and npm.

## 2. Local PostgreSQL Setup (Windows / macOS / Linux)
1. Install PostgreSQL from https://www.postgresql.org/download/ and start the PostgreSQL service.
2. Create a database named `novacart`:
   ```sql
   CREATE DATABASE novacart;
   ```
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/novacart?schema=public"
   ```

## 3. Run Prisma Client Generation, Migrations & Seed
From the `backend/` directory:
```bash
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```
(Or `npx prisma migrate dev --name init` if creating a fresh dev migration.)

## 4. Relational Schema Overview (11 Models)
- `User` (`id`, `name`, `email` unique, `phone`, `passwordHash`, `role`: `CUSTOMER` | `ADMIN`, `isActive`)
- `Address` (1-to-many with `User`)
- `Category` (`id`, `name` unique, `slug` unique, `description`, `imageUrl`, `isActive`)
- `Product` (belongs to `Category`; `Decimal(10,2)` price, `discountPercent`, `stock`, `images[]`, `specifications` JSON)
- `Cart` & `CartItem` (1-to-1 with `User`, unique `[cartId, productId]`)
- `Order` & `OrderItem` (snapshots purchased price, discount, quantity, and line total)
- `Payment` (1-to-1 with `Order`; `COD` | `SIMULATED_ONLINE`, `PENDING` | `PAID` | `FAILED` | `REFUNDED`)
- `Review` (unique `[userId, productId]`, drives `avgRating` & `reviewCount`)
- `NewsletterSubscription` (unique `email`)
