# Rivalis - Deployment Guide

## Architecture

Rivalis is a full-stack application with:
- **Frontend**: React + Vite (deploys to Netlify)
- **Backend**: Express.js + Node.js (deploys separately to Railway, Render, Heroku, etc.)
- **Database**: PostgreSQL (Neon)

## Frontend Deployment (Netlify)

### 1. Build the Frontend
```bash
npm run build
```
This creates optimized static files in `dist/public/`.

### 2. Connect to Netlify
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

Or connect your GitHub repository:
1. Push code to GitHub
2. Go to https://app.netlify.com
3. Click "New site from Git"
4. Select your repository
5. Set build command: `npm run build`
6. Set publish directory: `dist/public`
7. Deploy!

### 3. Environment Variables (Netlify)
Set these in Netlify dashboard under **Site settings → Build & deploy → Environment**:

```
VITE_API_URL=https://your-backend-url.com
VITE_WS_URL=wss://your-backend-url.com
```

## Backend Deployment (Railway/Render/Heroku Alternative)

### Option 1: Railway (Recommended)
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize
railway init

# Set environment variables
railway variables set DATABASE_URL="your-neon-db-url"
railway variables set REPL_ID="your-replit-id"
railway variables set SESSION_SECRET="your-secret"
railway variables set NODE_ENV="production"

# Deploy
railway up
```

### Option 2: Render
1. Push code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect GitHub repository
5. Set build command: `npm run build`
6. Set start command: `npm start`
7. Add environment variables
8. Deploy!

### Option 3: Heroku Alternative (Fly.io)
```bash
# Install Fly CLI
brew install flyctl  # or download from fly.io

# Login
fly auth login

# Launch app
fly launch

# Deploy
fly deploy
```

## Environment Variables Required

### Backend (.env or hosting platform)
```
DATABASE_URL=postgresql://user:password@neon.tech/db
REPL_ID=your-replit-auth-id
ISSUER_URL=https://replit.com/oidc
SESSION_SECRET=a-long-random-secret-key
NODE_ENV=production
PORT=3000
```

### Frontend (Netlify build environment)
```
VITE_API_URL=https://your-backend-url.com
VITE_WS_URL=wss://your-backend-url.com
```

## Database Setup (Neon PostgreSQL)

1. Go to https://console.neon.tech
2. Create new project
3. Copy the CONNECTION STRING (DATABASE_URL)
4. Push schema: `npm run db:push`
5. Seed data: `npx tsx server/seed.ts`

## Monitoring & Logs

### Netlify Frontend
- Netlify Dashboard → Deploys → View deployment logs
- Check build errors in the deploy log

### Backend Logs
- Railway: `railway logs`
- Render: Dashboard → Logs
- Fly: `fly logs`

## Production Checklist

- [ ] Database URL set and schema pushed
- [ ] Replit Auth credentials configured
- [ ] SESSION_SECRET is a strong random string
- [ ] VITE_API_URL points to production backend
- [ ] VITE_WS_URL points to production backend
- [ ] CORS enabled on backend for Netlify domain
- [ ] WebSocket WSS protocol enabled
- [ ] SSL/HTTPS enforced
- [ ] Rate limiting configured on backend
- [ ] Error logging set up
- [ ] Backup database

## Testing Production

After deployment, test:
1. Visit https://your-netlify-domain.com
2. Login with Replit Auth
3. View events and place a test bet
4. Check wallet connection
5. Watch an ad and verify reward
6. Check chat functionality

## Troubleshooting

### CORS Errors
Add to backend `server/routes.ts`:
```typescript
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", process.env.VITE_API_URL);
  res.header("Access-Control-Allow-Credentials", "true");
  next();
});
```

### WebSocket Connection Issues
- Ensure WSS is used for HTTPS
- Check WebSocket is not blocked by CDN
- Verify backend supports WebSocket upgrades

### Database Connection Errors
- Check DATABASE_URL is correct
- Verify Neon database is running
- Check network firewall allows connections
- Run `npm run db:push` again

## Support

For issues:
1. Check Netlify and backend platform logs
2. Verify all environment variables are set
3. Test CORS with curl: `curl -i https://your-backend/api/events`
4. Test WebSocket: `wscat -c wss://your-backend/ws`
