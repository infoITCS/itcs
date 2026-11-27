# ITCS Website

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- MongoDB connection string to run the API-backed features

## Run the frontend

From the project root:

```powershell
npm install
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>. The frontend can start
without the backend, but API-backed features such as blog data will not load.

## Run the full application

1. Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection
   string. Set `JWT_SECRET` to a random value at least 32 characters long.
   Email and Microsoft authentication settings are only needed for those
   features.

   ```powershell
   Copy-Item .env.example .env
   ```

2. Install frontend and backend dependencies:

   ```powershell
   npm install
   npm install --prefix src/Backend
   ```

3. Start the backend in one terminal:

   ```powershell
   npm run dev:server
   ```

4. Start the frontend in a second terminal:

   ```powershell
   npm run dev
   ```

Visit <http://localhost:5173>. Vite proxies `/api` and `/uploads` requests to
the backend at <http://localhost:5000>. Check backend availability at
<http://localhost:5000/api/health>.

Do not commit `.env` or use production credentials in a local environment.

## Other commands

```powershell
npm run build  # Production build, tag SEO prerendering, and sitemap generation
npm run check  # Check that the application entry point loads
npm run lint   # Run ESLint
```
