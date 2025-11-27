# Netlify Deployment - Complete Setup Guide

## Step-by-Step Netlify Configuration

### Step 1: Connect Your GitHub Repository

1. Go to **https://app.netlify.com**
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **GitHub** and authorize Netlify
4. Select your repository (where you pushed this Rivalis code)
5. Click **"Deploy site"**

Netlify will auto-detect `netlify.toml` and configure everything automatically.

---

## Step 2: Configure Environment Variables

After your first deploy, you need to add environment variables.

### In Netlify Dashboard:

1. Go to **Site settings** → **Build & deploy** → **Environment**
2. Click **"Edit variables"**
3. Add these environment variables:

| Key | Value | Description |
|-----|-------|-------------|
| `VITE_API_URL` | `https://your-backend-url.com` | Your backend API URL (see below) |
| `VITE_WS_URL` | `wss://your-backend-url.com` | Your backend WebSocket URL (use wss:// not ws://) |

**Example Backend URLs:**
- If using Replit: `https://rivalis-xxxxx.replit.dev`
- If using Railway: `https://rivalis-backend.railway.app`
- If using Render: `https://rivalis-backend.onrender.com`

4. Click **"Save"**

---

## Step 3: Trigger a Redeploy

After adding environment variables, you MUST redeploy:

1. Go to **Deploys** tab
2. Click **"Trigger deploy"** → **"Deploy site"**
3. Wait 2-3 minutes for the build to complete

---

## netlify.toml Explanation

The `netlify.toml` file automatically configures Netlify:

```toml
[build]
command = "npm run build"        # Run this to build your app
publish = "dist/public"          # Deploy files from this folder

[[redirects]]
from = "/*"
to = "/index.html"
status = 200                     # SPA routing - all URLs go to index.html
```

**What this does:**
- Builds your frontend with Vite
- Publishes the optimized files from `dist/public/`
- Routes all requests to `index.html` (for client-side routing with wouter)
- Environment variables enable your frontend to connect to your backend

---

## Backend URL Setup

You need your backend deployed BEFORE setting environment variables.

### Option 1: Keep Backend on Replit (FREE)

Your backend is already running on Replit. To make it permanently accessible:
1. In Replit, click **Publish** button (top right)
2. Get your live Replit URL (e.g., `https://rivalis-xxxxx.replit.dev`)
3. Use that as `VITE_API_URL` in Netlify

### Option 2: Deploy Backend to Railway (FREE Tier)

1. Go to https://railway.app
2. Create new project
3. Select **GitHub** and connect your repo
4. Add environment variables (DATABASE_URL, SESSION_SECRET, etc.)
5. Get your Railway URL (e.g., `https://rivalis-backend.railway.app`)
6. Use that as `VITE_API_URL` in Netlify

### Option 3: Deploy Backend to Render (FREE Tier)

1. Go to https://render.com
2. Create new **Web Service**
3. Connect GitHub repo
4. Build: `npm install`
5. Start: `npm start`
6. Add environment variables
7. Get your Render URL (e.g., `https://rivalis-backend.onrender.com`)
8. Use that as `VITE_API_URL` in Netlify

---

## Complete Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Netlify site created and connected to GitHub
- [ ] Backend deployed and running (get URL)
- [ ] `VITE_API_URL` set in Netlify environment variables
- [ ] `VITE_WS_URL` set in Netlify environment variables
- [ ] Manual redeploy triggered after setting environment variables
- [ ] App loads at your Netlify URL
- [ ] Can login with Replit Auth
- [ ] Can view events, place bets, watch ads

---

## Troubleshooting

### "404 Not Found" on page refresh
**Solution:** This is expected in Netlify SPA setup and should be working. If not, verify the redirect rule is in netlify.toml.

### "Cannot connect to backend"
**Solution:** Check that:
1. `VITE_API_URL` environment variable is set correctly
2. Backend is actually running at that URL
3. You did a manual redeploy after setting the environment variable

### "WebSocket connection failed"
**Solution:** 
1. Make sure `VITE_WS_URL` uses `wss://` (not `ws://`)
2. Make sure it points to the same domain as `VITE_API_URL`

### Build fails during deploy
**Solution:** Check Netlify Deploy Log:
1. Go to **Deploys** tab
2. Click the failed deploy
3. Click **"Deploy log"** and scroll to find the error

---

## Production URLs

After deployment, your app will be at:
- **Netlify Frontend:** `https://rivalis-xxxxx.netlify.app`
- **Your Backend:** `https://your-backend-url.com` (Replit, Railway, or Render)

Both URLs need to be accessible for the app to work.

---

## Important Notes

1. **Frontend only on Netlify** - Netlify hosts static HTML/CSS/JS only
2. **Backend elsewhere** - Your Express backend runs on Replit, Railway, or Render
3. **Environment variables** - Are set at build time, so redeploy after changing them
4. **CORS** - Backend must allow requests from your Netlify domain
5. **WebSocket** - Must use `wss://` (secure WebSocket) for HTTPS

---

## Live App Testing

After deployment, test these features:
1. ✅ Open app in browser
2. ✅ Login with Replit Auth
3. ✅ View events and odds
4. ✅ Place a test bet
5. ✅ Watch an ad and earn crypto
6. ✅ Connect MetaMask wallet
7. ✅ Check real-time chat

If all work, your app is live and functional! 🚀
