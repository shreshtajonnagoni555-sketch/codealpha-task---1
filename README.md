# NextGen Commerce

A complete, production-ready full-stack e-commerce application.

## Features
- Modern UI with Glassmorphism & Animations
- Full Responsive Design (Mobile First)
- User Authentication (JWT)
- Product Search, Filter, & Sort
- Shopping Cart & Wishlist
- Checkout with Dummy Payment Integrations
- Admin Dashboard for Product & Order Management
- RESTful API

## Tech Stack
**Frontend:** HTML5, CSS3, Vanilla JS (ES6+), Fetch API
**Backend:** Node.js, Express.js
**Database:** MongoDB with Mongoose
**Security:** bcryptjs, jsonwebtoken, express-validator

## Installation

1. **Clone the repository** (if applicable) or download the files.
2. **Install Dependencies**
   ```bash
   npm install
   ```
3. **MongoDB Setup**
   Ensure you have MongoDB running locally or a MongoDB URI from MongoDB Atlas.
4. **Environment Variables**
   Rename `.env.example` to `.env` and configure your variables:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

## Run Commands

Start the development server (runs with nodemon):
```bash
npm run dev
```

Start the production server:
```bash
npm start
```

For the frontend, simply serve the `client/pages/index.html` file using a live server (e.g. VSCode Live Server) or any static file server on port 3000. Wait, in this setup, the frontend files are static HTML. You can open `client/pages/index.html` directly in the browser or use `npx serve client`.

## Screenshots Placeholder
![Home Page](placeholder)
![Product Details](placeholder)
![Cart](placeholder)

## API Documentation

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update item quantity in cart
- `DELETE /api/cart/:id` - Remove item from cart

### Orders
- `POST /api/orders` - Place order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist` - Add item to wishlist
- `DELETE /api/wishlist/:id` - Remove item from wishlist
