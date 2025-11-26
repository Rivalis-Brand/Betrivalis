# Deploy Rivalis COMPLETELY FREE

**Zero-cost deployment across 3 free services:**

## Step 1: Deploy Backend to Render (5 minutes)

### 1a. Push to GitHub
```bash
git add .
git commit -m "Deploy Rivalis"
git push origin main
```

### 1b. Deploy on Render
1. Go to https://render.com (create account, free tier)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Fill in:
   - **Name**: `rivalis-backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (750 hours/month)
5. Click "Create Web Service"
6. Wait 2-3 minutes for build

### 1c. Add Environment Variables
Once deployment starts:
1. Go to Settings tab
2. Under "Environment", add:
   - `DATABASE_URL`: (copy from your Replit DATABASE_URL)
   - `SESSION_SECRET`: (any random string, e.g., `super-secret-key-12345`)
   - `REPL_ID`: (your Replit ID)
   - `ISSUER_URL`: `https://replit.com/oidc`

**Save your backend URL**: `https://rivalis-backend.onrender.com`

---

## Step 2: Deploy Frontend to Vercel (5 minutes)

### 2a. Deploy on Vercel
1. Go to https://vercel.com (create account, free tier)
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. It auto-detects Next.js/Vite
5. Build settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/public`
6. Add Environment Variables:
   - `VITE_API_URL`: `https://rivalis-backend.onrender.com` (from Step 1c)
   - `VITE_WS_URL`: `wss://rivalis-backend.onrender.com` (same domain, wss protocol)
7. Click "Deploy"

Wait 1-2 minutes for deployment.

**Your live app**: `https://rivalis-xxxxx.vercel.app`

---

## Step 3: Verify It Works

Visit your Vercel URL and test:
- ✅ Login with Replit Auth
- ✅ View events
- ✅ Place bets
- ✅ Watch ads
- ✅ Check chat

---

## Important Notes

### Render Limitations (Free Tier)
- **750 compute hours/month** (enough for hobby use, ~25 hours/day)
- App spins down after 15 min of inactivity (5 sec startup when accessed)
- No performance guarantees, but sufficient for a sports betting app

### Vercel Limitations (Free Tier)
- ✅ Unlimited deployments
- ✅ Automatic HTTPS
- ✅ Auto-deploys on git push

### Database
- Neon PostgreSQL free tier: 3GB storage, 10 connections
- Your data is stored and persists

---

## Troubleshooting

### "Can't connect to backend"
1. Check Render deployment completed
2. Verify backend URL in Vercel environment variables
3. Ensure DATABASE_URL is set on Render

### "WebSocket errors"
Make sure VITE_WS_URL uses `wss://` (secure WebSocket)

### "Backend keeps spinning down"
Normal on free tier. Just refresh and it wakes up.

### "Need more hours/storage"
Free tiers should be sufficient. If you need more, upgrade to paid.

---

## Cost Summary

| Service | Free Tier | Cost |
|---------|-----------|------|
| Vercel | Unlimited | **FREE** |
| Render | 750 hrs/mo | **FREE** |
| Neon | 3GB storage | **FREE** |
| **TOTAL** | - | **$0/month** |

---

## Next Steps (Optional)

Want your own domain? Add one to either Vercel or Render for ~$12/year.

Need faster backend? Upgrade Render to Starter: $7/month.

---

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Render Docs**: https://render.com/docs
- **Neon Docs**: https://neon.tech/docs
