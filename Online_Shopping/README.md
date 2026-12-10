# Online Shopping

## Connect to the backend

1. Configure and run the backend using [Backend/README.md](../Backend/README.md). It can use local MongoDB or a MongoDB Atlas connection string in `Backend/.env`.
2. Copy `.env.examples` to `.env.local` in this folder. Set `VITE_API_URL` to the backend API URL if it is not `http://localhost:3001/api`.
3. Install frontend dependencies with `npm install`, then start Vite with `npm run dev`.

The shop catalogue loads from the backend API, and checkout saves orders to MongoDB. Registration and sign-in use the backend's MongoDB user collection and JWT authentication endpoints; the frontend stores the returned token and sends it as a bearer token with API requests.

## Original Vite template notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
