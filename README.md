# Online Shopping MERN

A React and Vite storefront backed by an Express API and MongoDB. It includes customer sign-in, product search and details, cart and checkout, product reviews, and administrator product, order, and sales management.

## Run locally

1. Start MongoDB.
2. Configure and start the backend. See [Backend/README.md](Backend/README.md). The backend listens on `http://localhost:3001` by default.
3. Copy `.env.examples` to `.env.local` in the repository root. Set `VITE_API_URL=http://localhost:3001/api` if needed.
4. From the repository root, run `npm install` and `npm run dev`. Vite serves the frontend on `http://localhost:5173`.

The backend seeds the catalogue when it first connects to an empty database. Keep real credentials in local `.env` files; use the checked-in example files only as templates.

## Create an administrator

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in `Backend/.env`, then run `npm run bootstrap-admin` from `Backend`.

## Tests

Run frontend checks from the repository root:

```powershell
npm run lint
npm test
npm run build
```

Run backend tests from `Backend`:

```powershell
npm test
```

## Docker

Copy `.env.example` to `.env`, set a strong `JWT_SECRET`, then run:

```powershell
docker compose up --build
```

The storefront is served at `http://localhost`.
