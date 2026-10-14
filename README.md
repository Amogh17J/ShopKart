# ShopKart - Full-Stack MERN E-Commerce Platform

ShopKart is a modern, responsive full-stack e-commerce web application built using the MERN stack (MongoDB, Express, React, Node.js) with end-to-end Razorpay payment workflow and HMAC SHA256 signature verification.

---

## Features

- **Authentication & Authorization**: Secure signup, login, and persistent session management using JWT and HTTP-only cookies.
- **Product Catalog**: Dynamic catalog with instant search, category filtering, stock availability badges, and sorting.
- **Interactive Cart**: Real-time quantity updates, price calculation, out-of-stock validation, and database synchronization.
- **Wishlist**: Quick-action wishlist toggling with one-click move to cart.
- **Payment & Checkout**: Multi-step checkout with address validation, Razorpay checkout modal integration, server-side price calculation, and HMAC SHA256 payment signature verification.
- **Order Tracking**: Order history dashboard with status progression tracker (Placed -> Confirmed -> Shipped -> Delivered).

---

## Tech Stack

- **Frontend**: React 19, Vite, React Router 7, Axios, Lucide React / Modern SVG Icons, Responsive CSS
- **Backend**: Node.js, Express 5, Mongoose (MongoDB ODM), JSONWebToken (JWT), bcryptjs, Cookie-Parser, CORS, Razorpay SDK
- **Database**: MongoDB Atlas

---

## Project Structure

```
ShopKart/
├── backend/
│   ├── config/             # DB & Razorpay configuration
│   ├── controllers/        # Request handlers (auth, cart, order, product, wishlist)
│   ├── middlewares/        # Auth & validation middleware
│   ├── models/             # Mongoose schemas (Customer, Product, Order)
│   ├── routes/             # Express API routes
│   ├── utils/              # Token generator & seed script
│   ├── index.js            # Express server entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── components/     # Reusable UI components (Navbar, Footer, ProductCard, etc.)
│   │   ├── context/        # React Context providers (Auth, Cart, Wishlist)
│   │   ├── pages/          # Application views (Home, Products, Cart, Checkout, Orders, etc.)
│   │   ├── services/       # Axios API client & endpoints
│   │   ├── App.jsx         # App router & layout
│   │   ├── main.jsx        # React root entry point
│   │   └── index.css       # Design system & styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .gitignore              # Git ignore rules protecting secrets & dependencies
└── README.md               # Documentation & setup guide
```

---

## Getting Started

### Prerequisites

- Node.js (v18.x or later)
- npm or yarn
- MongoDB Atlas account or local MongoDB instance

---

### 1. Clone Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ShopKart
```

---

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure the following variables in `backend/.env`:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   FRONTEND_URL=http://localhost:5173
   ```

5. Seed sample products into your database:
   ```bash
   npm run seed
   ```

6. Start the backend development server:
   ```bash
   npm start
   ```
   Backend will run on `http://localhost:3000`.

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Create your `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `VITE_API_BASE_URL`:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   ```

4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`.

---

## API Endpoints Summary

### Authentication (`/api/customers`)
- `POST /register` - Register new customer
- `POST /login` - Log in customer & receive token
- `POST /logout` - Log out & clear cookie
- `GET /me` - Get current authenticated user profile

### Products (`/api/products`)
- `GET /` - List all products (with category & search filtering)
- `GET /:id` - Get single product details
- `POST /` - Add product (admin)
- `PUT /:id` - Update product
- `DELETE /:id` - Remove product

### Cart (`/api/cart`)
- `GET /` - Get user cart items
- `POST /` - Add item to cart
- `PUT /:productId` - Update item quantity
- `DELETE /:productId` - Remove item from cart
- `DELETE /` - Clear cart

### Wishlist (`/api/wishlist`)
- `GET /` - Get user wishlist
- `POST /` - Add item to wishlist
- `DELETE /:productId` - Remove item from wishlist

### Orders (`/api/orders`)
- `POST /create-payment-order` - Create server-side order with stock check & price calculation
- `POST /verify-payment` - Verify Razorpay HMAC signature, deduct inventory & clear cart
- `GET /` - Fetch authenticated user's order history
- `GET /:id` - Fetch single order detail
- `PATCH /:id/status` - Update order progression status

---

## Security & Best Practices

- **Zero Secret Exposure**: All credentials, database connection strings, and API secrets are loaded through environment variables.
- **Server-Side Validation**: Prices are computed server-side directly from database records to prevent client-side tampering.
- **Cryptographic Verification**: Payment callbacks verify HMAC SHA256 signatures before updating inventory or marking orders as paid.
- **CORS Protection**: Restricted origins configured with dynamic support for local development and authorized production domains.
