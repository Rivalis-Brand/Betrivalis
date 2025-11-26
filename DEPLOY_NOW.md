# Deploy Rivalis to Netlify NOW

## Option 1: One-Command Deploy (Recommended)

Run this in your terminal:

```bash
bash deploy-to-netlify.sh
```

This will:
1. ✅ Build the frontend
2. ✅ Install Netlify CLI if needed
3. ✅ Authenticate with your Netlify account
4. ✅ Deploy to production

## Option 2: Manual Steps

### Step 1: Install Netlify CLI
```bash
npm install -g netlify-cli
```

### Step 2: Authenticate
```bash
netlify login
```
This opens your browser to authorize.

### Step 3: Deploy Frontend
The frontend is already built at `dist/public/`. Deploy with:
```bash
netlify deploy --prod --dir=dist/public
```

You'll get a production URL like: `https://rivalis-xxxxx.netlify.app`

### Step 4: Set Environment Variables
1. Go to https://app.netlify.com/sites/YOUR-SITE-NAME/settings/build
2. Under "Build & deploy" → "Environment variables", add:
   - Key: `VITE_API_URL` → Value: `https://your-backend-url.com`
   - Key: `VITE_WS_URL` → Value: `wss://your-backend-url.com`

### Step 5: Trigger Redeploy
1. In Netlify dashboard, click "Deploys" tab
2. Click "Trigger deploy" → "Deploy site"

Wait 1-2 minutes for the deploy to complete.

## Option 3: Connect GitHub (Auto-Deploy)

For continuous deployment:

1. Push this repo to GitHub:
   ```bash
   git remote add origin https://github.com/your-username/rivalis.git
   git push -u origin main
   ```

2. Go to https://app.netlify.com
3. Click "New site from Git"
4. Select your GitHub repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist/public`
6. Add environment variables
7. Click "Deploy site"

From now on, every push to main will auto-deploy!

## What You Need

### Before Deploying:
- [x] Frontend code (ready)
- [x] Build files (ready at `dist/public/`)
- [ ] Netlify account (create at netlify.com)
- [ ] Backend URL (deploy backend first to Railway/Render/Heroku)

### Backend Requirements:
Your backend must be deployed and running at an accessible URL. See `DEPLOYMENT.md` for backend deployment options.

## Troubleshooting

### "netlify not found"
Install it globally:
```bash
npm install -g netlify-cli
```

### "Not authenticated"
Run:
```bash
netlify login
```

### "Build failed"
Check build logs:
```bash
netlify deploy --prod --dir=dist/public --verbose
```

### "Can't connect to backend"
Make sure:
1. Backend URL is set in environment variables
2. Backend is actually running
3. CORS is enabled on backend
4. WebSocket connections aren't blocked

## Support Links

- [Netlify Docs](https://docs.netlify.com)
- [Netlify CLI](https://cli.netlify.com)
- [Environment Variables Guide](https://docs.netlify.com/configure-builds/environment-variables)
