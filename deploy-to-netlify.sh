#!/bin/bash

# Rivalis - Deploy to Netlify
# This script deploys the frontend to Netlify

echo "🚀 Deploying Rivalis to Netlify..."
echo ""

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI not found. Installing..."
    npm install -g netlify-cli
fi

# Check if user is authenticated
if ! netlify status &> /dev/null; then
    echo "🔐 Please authenticate with Netlify..."
    netlify login
fi

# Build the project
echo "📦 Building frontend..."
npm run build

# Deploy to Netlify
echo "📤 Deploying to Netlify..."
netlify deploy --prod --dir=dist/public

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Set environment variables in Netlify dashboard:"
echo "   - VITE_API_URL=https://your-backend-domain.com"
echo "   - VITE_WS_URL=wss://your-backend-domain.com"
echo "2. Trigger a redeploy to apply environment variables"
echo ""
