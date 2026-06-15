# Production Deployment Guide - CareerPilot

This guide describes the step-by-step instructions to deploy CareerPilot to production using industry-standard cloud platforms: **MongoDB Atlas** (Database), **Render** (Node.js backend), and **Vercel** (Vite React frontend).

---

## 1. Database Setup: MongoDB Atlas

1. **Sign Up / Log In**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and log in.
2. **Create Cluster**: Select the free tier (M0) cluster, choose your preferred cloud provider (e.g., AWS), and select a region close to your target audience.
3. **Database Security User**: 
   * Navigate to **Database Access** under the Security tab.
   * Add a new database user with **Read and write to any database** privilege.
   * Choose password authentication and note down the credentials.
4. **Network Access (IP Whitelisting)**:
   * Navigate to **Network Access** under the Security tab.
   * Add an IP Address: Choose **Allow Access from Anywhere** (`0.0.0.0/0`) since cloud platforms like Render rotate their outbound IP addresses.
5. **Get Connection String**:
   * Click **Database** under Deployment, then click **Connect** on your cluster.
   * Choose **Drivers** as the connection method.
   * Copy the connection string (looks like `mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/?retryWrites=true&w=majority`).
   * Replace `<username>` and `<password>` with your database user credentials.

---

## 2. Backend Deployment: Render

Render is a robust, developer-friendly cloud provider perfect for Node.js Express servers.

1. **Git Repository preparation**:
   Ensure your backend code (Express folder) is pushed to a Git repository (GitHub / GitLab).
2. **Create Web Service**:
   * Log in to [Render](https://render.com/).
   * Click **New** -> **Web Service**.
   * Link your Git repository.
3. **Configure Service Settings**:
   * **Name**: `careerpilot-server`
   * **Environment**: `Node`
   * **Region**: Choose a region close to your database server.
   * **Branch**: `main` (or your primary branch)
   * **Root Directory**: `server` (or leave blank if it is in the repository root)
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
4. **Environment Variables**:
   Under the **Environment** tab, click **Add Environment Variable** and define:
   * `NODE_ENV`: `production`
   * `PORT`: `10000` (Render binds this port automatically)
   * `MONGODB_URI`: *Your MongoDB Atlas connection string*
   * `JWT_SECRET`: *A secure random key to sign auth tokens*
   * `GEMINI_API_KEY`: *Your Google AI Studio API key*
   * *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: *If saving uploads to Cloudinary*
5. **Deploy**: Click **Deploy Web Service**. Render will install dependencies and start the server. Note down your backend URL (e.g., `https://careerpilot-api.onrender.com`).

---

## 3. Frontend Deployment: Vercel

Vercel is the recommended, zero-config hosting platform for React/Vite single-page applications.

1. **Git Repository preparation**:
   Ensure your client code is pushed to your Git repository.
2. **Create Project**:
   * Log in to [Vercel](https://vercel.com/).
   * Click **Add New** -> **Project**.
   * Import your Git repository.
3. **Configure Build Settings**:
   * **Framework Preset**: `Vite` (Vercel auto-detects this)
   * **Root Directory**: `client` (or leave blank if it is in the repository root)
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. **Environment Variables**:
   Click **Environment Variables** and add:
   * `VITE_API_URL`: `https://your-render-service-url.onrender.com/api` (Point this to your live Render backend URL, including the `/api` suffix)
5. **Deploy**: Click **Deploy**. Vercel will compile the assets and serve them.
6. **Custom Routes Notice**:
   * We have pre-configured [vercel.json](file:///client/vercel.json) in the client folder. This instructs Vercel to route all deep links (e.g., `/dashboard/ai/resume`) to `index.html`, letting React Router resolve them without throwing 404 errors on browser reloads.

---

## 4. Production Security & CORS Policy

For development, the backend has CORS set to open:
```javascript
app.use(cors({
  origin: '*',
  ...
}));
```
For production readiness, we recommend limiting access to your Vercel frontend URL only. Open [app.js](file:///server/src/app.js) and modify the CORS configurations before deploying:
```javascript
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-careerpilot-client.vercel.app' 
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

Your personal operating system for placements is now fully ready for deployment!
