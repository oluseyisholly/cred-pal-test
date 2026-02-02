# Zoldtyme Products API

A production-ready CRUD REST API built with Node.js, Express, TypeScript, MongoDB (Mongoose), JWT authentication, and Zod validation.

## Setup

```bash
npm install
npm run dev
```

Create a `.env` file using `.env.example` as a template.

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for signing JWTs
- `JWT_EXPIRES_IN` - Token expiration (default: `1d`)
- `PORT` - Server port (default: `4000`)

## Scripts

- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript
- `npm start` - Start production build
- `npm run seed` - Seed sample data

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Products (Protected)
- `POST /api/products`
- `GET /api/products?page=1&limit=10&q=mouse`
- `GET /api/products/:id`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`

## Sample Payloads

### Register
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "Password123!"
}
```

### Login
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```

### Create Product
```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic mouse",
  "price": 25.5,
  "currency": "NGN",
  "inStock": true
}
```

## Postman

Import `postman_collection.json` to test all endpoints. The login request automatically stores the token in the `token` collection variable.
