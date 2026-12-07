# NOVACART REST API Documentation

Base URL (Local): `http://localhost:5000/api`

All responses follow a consistent JSON envelope:
```json
{
  "success": true,
  "message": "Optional human-readable message",
  "data": {}
}
```
Error responses return `{ "success": false, "message": "...", "details": [...] }` with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `429`, `500`).

---

## 1. Health Check
- `GET /api/health` — Returns API health status.

## 2. Authentication (`/api/auth`)
Rate-limited to protect against brute-force attempts.
- `POST /api/auth/register` — Register a new customer (`name`, `email`, `phone`, `password`, `confirmPassword`). Sets HTTP-only cookie + returns `{ user, token }`.
- `POST /api/auth/login` — Authenticate user (`email`, `password`, `rememberMe`). Sets HTTP-only cookie + returns `{ user, token }`.
- `POST /api/auth/logout` — Clears auth cookie.
- `POST /api/auth/forgot-password` — Accepts `{ email }` and returns generic confirmation.
- `GET /api/auth/me` — **Auth required.** Returns current authenticated user profile.

## 3. Products (`/api/products`)
- `GET /api/products` — List active products with query parameters:
  - `search`, `category` (slug or ID), `brand`, `minPrice`, `maxPrice`, `minRating`, `inStock` (`true`/`false`), `featured`, `trending`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`, `popular`), `page`, `limit`.
- `GET /api/products/brands` — List distinct active product brands.
- `GET /api/products/:id` — Fetch single product by UUID or slug, including reviews and up to 4 related products.
- `GET /api/products/:id/reviews` — Fetch reviews and rating summary for a product.
- `POST /api/products` — **Admin only.** Create product (`multipart/form-data` or `application/json`).
- `PUT /api/products/:id` — **Admin only.** Update product fields, price, discount, stock, or images.
- `DELETE /api/products/:id` — **Admin only.** Deletes product (or deactivates if referenced by existing orders to preserve referential integrity).

## 4. Categories (`/api/categories`)
- `GET /api/categories` — List categories with product counts (`?includeInactive=true` for admin).
- `POST /api/categories` — **Admin only.** Create category.
- `PUT /api/categories/:id` — **Admin only.** Update category.
- `DELETE /api/categories/:id` — **Admin only.** Delete category (blocked if products are assigned).

## 5. Shopping Cart (`/api/cart`) — *Auth Required*
- `GET /api/cart` — Returns cart items and backend-recalculated `subtotal`, `discountAmount`, `shippingFee`, and `totalAmount`.
- `POST /api/cart` — Add product `{ productId, quantity }`. Enforces active status & stock limits.
- `PUT /api/cart/:itemId` — Update item quantity `{ quantity }`. Enforces stock limits.
- `DELETE /api/cart/:itemId` — Remove item from cart.
- `DELETE /api/cart` — Empty cart.

## 6. Orders (`/api/orders`) — *Auth Required*
- `POST /api/orders` — Place order inside a PostgreSQL transaction (`shippingName`, `shippingPhone`, `shippingAddress`, `shippingCity`, `shippingState`, `shippingPostalCode`, `paymentMethod`: `COD` | `SIMULATED_ONLINE`, `notes`, `saveAddress`). Recalculates all totals strictly from database prices, decrements stock, creates payment record, and clears cart.
- `GET /api/orders/my-orders` — List authenticated customer's orders.
- `GET /api/orders/:id` — View order details & tracking timeline (owner or admin).
- `PATCH /api/orders/:id/cancel` — Cancel eligible order (`PLACED`, `CONFIRMED`, `PROCESSING`) and atomically restore product stock.

## 7. User Profile & Addresses (`/api/users`) — *Auth Required*
- `GET /api/users/profile` — Fetch profile + saved addresses.
- `PUT /api/users/profile` — Update name & phone.
- `PUT /api/users/change-password` — Verify current password and update password hash.
- `POST /api/users/addresses` — Add shipping address.
- `PUT /api/users/addresses/:id` — Update shipping address.
- `DELETE /api/users/addresses/:id` — Delete shipping address.

## 8. Reviews & Newsletter
- `POST /api/reviews` — **Auth required.** Submit or update product review (`productId`, `rating`, `title`, `comment`) and recalculate product `avgRating`.
- `POST /api/newsletter/subscribe` — Subscribe `{ email }` to newsletter.

## 9. Administrator Endpoints (`/api/admin`) — *Admin Role Required (`403` for Customers)*
- `GET /api/admin/dashboard` — KPI metrics, low-stock alerts, recent orders, and Recharts datasets.
- `GET /api/admin/products` — List all products including inactive items.
- `POST /api/admin/upload` — Upload up to 5 product images (JPEG/PNG/WEBP/AVIF, max 5MB each).
- `GET /api/admin/orders` — Search and filter all orders.
- `PATCH /api/admin/orders/:id/status` — Update `status`, `paymentStatus`, and tracking `note`.
- `GET /api/admin/customers` — Search registered customers with order count and total spend.
- `GET /api/admin/customers/:id` — View customer profile, addresses, and full order history.
- `PATCH /api/admin/customers/:id/status` — Activate or deactivate customer account (`{ isActive }`).
