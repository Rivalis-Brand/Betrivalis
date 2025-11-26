# Rivalis - Crypto Sports Betting Platform

## Overview

Rivalis is a crypto-based sports betting platform with a retro cyberpunk gaming aesthetic. The application allows users to place cryptocurrency wagers on live sports events, earn crypto through offerwall tasks and ad-watching, and participate in a real-time global chat. The platform emphasizes a neon red (#FF0033, #FF1744) and black color scheme with glowing effects throughout, creating a distinctive retro-arcade meets modern-crypto aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type-safe component development
- Vite for fast development builds and hot module replacement
- TanStack Query (React Query) for server state management and caching
- Wouter for lightweight client-side routing
- Tailwind CSS for utility-first styling with custom design system

**UI Component System:**
- Shadcn UI (New York style) as the foundational component library
- Radix UI primitives for accessible, unstyled components
- Custom retro-cyberpunk themed components extending Shadcn base
- Design system defined in `design_guidelines.md` with specific typography (Orbitron, Space Mono, Press Start 2P fonts) and spacing primitives

**State Management Strategy:**
- React Query for all server-side data fetching and mutations
- Local component state (useState) for UI-specific interactions
- WebSocket connections managed in page components for real-time features
- No global state management library (Redux/Zustand) - relying on React Query cache

**Key Pages:**
- Landing: Unauthenticated marketing page with login CTA
- Dashboard: Main hub with live events, stats ticker, and betting slip
- Events: Filterable sports events listing with search and betting
- My Bets: User's wager history with pending/completed tabs
- Earn: Offerwall tasks and ad-watching for crypto rewards
- Profile: User statistics and account information
- Wallet: Transaction history and wallet connection management

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript running on Node.js
- Separate dev (`index-dev.ts`) and production (`index-prod.ts`) entry points
- Development mode integrates Vite middleware for HMR
- Production mode serves pre-built static assets

**Authentication & Sessions:**
- Replit Auth integration using OpenID Connect (OIDC)
- Passport.js with custom OpenID Client strategy
- Session storage in PostgreSQL via connect-pg-simple
- Express-session middleware with 7-day session TTL
- Session cookies with httpOnly and secure flags for security

**API Design Pattern:**
- RESTful API endpoints under `/api/*` prefix
- Authentication middleware (`isAuthenticated`) protecting user-specific routes
- Mutation-based updates for wagers, transactions, and user actions
- Real-time features implemented via WebSocket server alongside HTTP

**Real-time Communication:**
- WebSocket server (ws library) running alongside Express HTTP server
- Client connections tracked with user metadata (userId, userName, userImage)
- Broadcasting system for global chat messages
- Online user count tracking and distribution

### Data Storage

**Database:**
- PostgreSQL as primary data store
- Neon Serverless for PostgreSQL hosting (indicated by @neondatabase/serverless)
- WebSocket-based connection pooling for serverless compatibility

**ORM & Schema:**
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with TypeScript types generated from Drizzle schemas
- Drizzle-Zod integration for runtime validation
- Migration support via drizzle-kit

**Data Models:**
- `users`: User profiles with Replit Auth integration, wallet addresses, balances, and statistics
- `sportsEvents`: Sports betting events with teams, odds, spreads, over/under, and pool totals
- `wagers`: User bets with event references, amounts, selections, and outcomes
- `transactions`: Financial transaction history for deposits, withdrawals, and rewards
- `chatMessages`: Global chat message storage
- `offerwallTasks`: Available earning tasks with reward amounts and completion tracking
- `taskCompletions`: User task completion records
- `sessions`: PostgreSQL-backed session storage for authentication

**Decimal Precision:**
- Financial amounts (balances, wagers, rewards) stored as DECIMAL(18,8) for cryptocurrency precision
- Ensures accurate fractional ETH/crypto calculations

### External Dependencies

**Authentication:**
- Replit Auth (OpenID Connect) for user authentication
- OAuth flow with issuer URL: `https://replit.com/oidc`
- Requires environment variables: `REPL_ID`, `ISSUER_URL`, `SESSION_SECRET`

**Database:**
- Neon Serverless PostgreSQL
- Connection via `DATABASE_URL` environment variable
- WebSocket constructor override (ws library) for compatibility with Neon's serverless architecture

**Third-party Services (Potential):**
- Sports data APIs (not currently integrated - sample data from seed file)
- Cryptocurrency wallet connections (MetaMask browser extension detection)
- Offerwall providers (abstracted, not currently integrated)
- Ad network integrations (placeholder implementation)

**Development Tools:**
- Replit-specific plugins: vite-plugin-runtime-error-modal, vite-plugin-cartographer, vite-plugin-dev-banner
- Enhanced development experience within Replit environment

**Font Resources:**
- Google Fonts CDN: Orbitron, Space Mono, Press Start 2P, Rajdhani
- Preconnected in HTML for performance optimization

**Design System:**
- Custom Tailwind configuration extending default theme
- CSS custom properties for theming (defined in index.css)
- Dark mode only enforcement (no light theme toggle)
- Neon glow effects via custom CSS classes