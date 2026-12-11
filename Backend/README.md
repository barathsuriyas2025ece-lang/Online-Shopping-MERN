# Backend API

## Configure the database

For local development, start the MongoDB service and copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

The template connects to `mongodb://127.0.0.1:27017/online_shopping`. Replace `JWT_SECRET` with a long random value before using the app beyond local development.

To use MongoDB Atlas instead, set `MONGO_URL` in `.env` to your Atlas connection string. Allow your development IP under **Network Access**, give the database user read/write access, and URL-encode special characters in its password. Rotate any database credentials that have been exposed. Keep credentials only in `.env`; do not commit that file.

Set `FRONTEND_URL` to the frontend origin if it differs from the local default, `http://localhost:5173`. The `online_shopping` database and sample catalogue are created on the first successful backend start.

For Google sign-in, set `GOOGLE_CLIENT_ID` to the web OAuth client ID used by the frontend. The backend verifies Google's ID token before creating or linking a customer account. Set this same ID in the frontend as `VITE_GOOGLE_CLIENT_ID`.

## Run locally

```powershell
npm install
npm run dev
```

The server listens on `http://localhost:3001` by default to avoid conflicts with other local projects. On its first successful connection to an empty database, it inserts the sample product catalogue.

## Create the administrator account

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters), and optionally `ADMIN_NAME` in `Backend/.env`. Then run:

```powershell
npm run bootstrap-admin
```

This creates the administrator if it does not exist, or promotes the matching account to administrator. Sign in with that email and password; the Admin area includes product CRUD, order management, sales analytics, and administrator account management. Existing admins can create additional admin accounts from the Administrators section. Product write, order-management, analytics, and admin-account API routes enforce the administrator role.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Server and MongoDB connection status |
| POST | `/api/auth/register` | Create a user and return a JWT |
| POST | `/api/auth/login` | Verify user credentials and return a JWT |
| GET | `/api/auth/admin/users` | List administrator accounts (admin only) |
| POST | `/api/auth/admin/users` | Create an administrator account (admin only) |
| GET | `/api/products` | List products; optional `?category=Fashion` or `?offer=true` |
| GET | `/api/products/:id` | Get a product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/orders` | Validate, price, and save an order |
| GET | `/api/orders/admin/analytics?period=month&timeZone=Asia%2FKolkata` | Admin sales summary, category/product breakdown, and time series for `day`, `month`, or `year` |

Analytics periods are calendar periods in the requested IANA time zone. The dashboard sends the administrator's browser time zone; API requests default to the current calendar month in UTC.

Creating an administrator requires name, age, address, mobile, email, and a password of 12 to 128 characters containing uppercase, lowercase, and number characters. The API always assigns the admin role; client-supplied roles are ignored.

Create a product with JSON such as:

```json
{
  "name": "Canvas Backpack",
  "category": "Accessories",
  "price": 1299,
  "rating": 4.5,
  "image": "https://example.com/backpack.jpg",
  "offer": false
}
```

Create an order with JSON such as:

```json
{
  "customer": {
    "name": "Test Customer",
    "email": "customer@example.com",
    "phone": "+91 98765 43210"
  },
  "address": {
    "street": "10 Main Street",
    "city": "Chennai",
    "pincode": "600001"
  },
  "paymentMethod": "cod",
  "items": [
    {
      "productId": "PRODUCT_ID_FROM_GET_PRODUCTS",
      "quantity": 1
    }
  ]
}
```

The order API reads current product prices from MongoDB and calculates subtotal, delivery, and total on the server. Orders are not exposed through a public read endpoint; inspect saved orders in MongoDB Compass. UPI is a demo payment option; this API does not process a real payment.

## Test with Postman

Import `postman/Online-Shopping-API.postman_collection.json`. Start the backend, then run the collection in order:

1. **Health** checks the MongoDB connection.
2. **List products** saves a product ID from the seeded catalogue.
3. **Create order** uses that product ID and verifies the returned saved order and server-calculated total.

The collection has response assertions for each request. A successful health response includes `"database": "connected"`. The product write endpoints are intended for local development; add authentication and authorization before exposing them publicly.

The legacy `/work` endpoints remain available separately.

Registration accepts `name`, `age`, `address`, `mobile`, `email`, and `password` (at least 8 characters). Passwords are hashed before storage. Both auth responses return a JWT that expires in 7 days and a password-free user profile.

## Docker

From the repository root, copy `.env.example` to `.env`, set a strong `JWT_SECRET`, and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first administrator. Then start the containers:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

Create the initial admin account in the containerized database:

```powershell
docker compose exec backend npm run bootstrap-admin
```

The storefront is available at `http://localhost`; MongoDB and the API stay on the private Compose network. After the first admin signs in, admins can create additional admin accounts in the dashboard. Product write routes and all admin management routes require an administrator JWT.
