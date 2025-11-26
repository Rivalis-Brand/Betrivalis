# Rivalis Design Guidelines

## Design Approach
**Reference-Based: Retro Cyberpunk Gaming Aesthetic**
Drawing inspiration from retro gaming interfaces, cyberpunk aesthetics, and modern crypto platforms like Polymarket and Stake. The design combines nostalgic arcade styling with contemporary sports betting functionality.

**Color Treatment (User-Specified)**
Black backgrounds with neon red (#FF0033, #FF1744) accents and glowing effects throughout. All guidance below focuses on layout and structure within this defined color palette.

## Typography System

**Primary Font**: "Orbitron" or "Rajdhana" (Google Fonts) - Angular, tech-forward
**Secondary Font**: "Space Mono" (monospace) for data/numbers
**Accent Font**: "Press Start 2P" for retro gaming elements (use sparingly)

**Hierarchy:**
- Hero/Display: 3xl to 5xl, bold weight, letter-spacing wide
- Section Headers: 2xl to 3xl, uppercase, tracking-wider
- Subheadings: xl to 2xl, medium weight
- Body Text: base to lg, regular weight
- Data/Stats: Monospace font, tabular numbers
- Button Text: sm to base, uppercase, bold

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-4, p-6, p-8
- Section spacing: py-12, py-16, py-24
- Gap between elements: gap-4, gap-6, gap-8

**Grid Structure:**
- Desktop: 12-column grid, max-w-7xl container
- Tablet: 8-column grid, responsive breakpoints
- Mobile: Single column, full-width with px-4 padding

## Component Library

### Navigation
**Fixed Top Bar** with glowing red underline separator:
- Logo (left): "RIVALIS" with neon glow effect
- Navigation links (center): Dashboard, Events, My Bets, Earn Crypto
- User section (right): Crypto balance display, wallet address (truncated), profile dropdown
- Height: h-16, backdrop blur on scroll

### Hero Section (Dashboard Landing)
Full viewport height section (min-h-screen) with:
- Large animated neon "RIVALIS" wordmark (centered top)
- Live stats ticker: Active wagers, Total pool, Winners today (scrolling horizontal)
- Featured betting events grid (3 columns desktop, 1 mobile)
- Quick connect wallet CTA with prominent glow effect
- Background: Subtle grid pattern overlay

### Betting Events Cards
Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3, gap-6):
- Card structure: Rounded corners (rounded-lg), glowing red border (border-2)
- Header: Sport icon + League name + Game time
- Main area: Teams/competitors with odds display
- Betting markets: Moneyline, Spread, Over/Under tabs
- Footer: "Place Bet" button + Current pool amount
- Hover state: Intensified glow, slight scale transform

### Wallet Connection Modal
Centered overlay (backdrop blur):
- Modal container: max-w-md, p-8
- Header: "Connect Wallet" with close button
- Wallet options: MetaMask, WalletConnect buttons (full width, gap-4)
- Each button: Icon left, wallet name, arrow right
- Footer: Security disclaimer text (text-sm, opacity-70)

### Betting Slip Interface
Sticky right sidebar (desktop) or bottom drawer (mobile):
- Header: "Your Bets" with total wager amount
- Bet items: Scrollable list with bet details, odds, potential payout
- Input: Crypto amount with balance display
- Place Bet button: Prominent, full-width, disabled state when insufficient funds
- Low balance alert: Pulsing "Earn Crypto" link to ads/offerwall

### Earn Crypto Section
Two-column layout (lg:grid-cols-2):
- Left column: Rewarded video ads interface
  - Video player placeholder with duration
  - Reward amount display (e.g., "Watch to earn 0.05 ETH")
  - "Start Video" button
- Right column: Offerwall tasks list
  - Task cards in vertical list (gap-4)
  - Task icon, description, reward amount, "Complete" button
  - Progress indicators for multi-step tasks

### Global Chat Panel
Fixed right sidebar (w-80, hidden on mobile, toggleable):
- Header: "Global Chat" with minimize button
- Messages area: Scrollable (flex-1, overflow-y-auto)
  - Message bubbles: Username (bold), timestamp, message text
  - User's own messages: Slightly differentiated styling
- Input area: Text field with send button (bottom sticky)
- Presence indicator: Online users count

### Active Wagers Dashboard
Table layout (desktop) / Card stack (mobile):
- Columns: Event, Bet Type, Amount, Odds, Status, Potential Payout
- Status indicators: Pending (pulsing), Live (animated), Settled
- Expandable rows for bet details
- Filter tabs: All, Pending, Live, Completed

### Wager History
Timeline-style layout:
- Date grouping headers
- Transaction cards showing:
  - Event name and outcome
  - Bet details and odds
  - Win/loss indicator with amount
  - Crypto transaction hash (truncated, copyable)

### User Profile Section
Split layout:
- Left: Profile card (avatar, username, member since, total wagered)
- Right: Tabbed interface
  - Account tab: Wallet connections, transaction history
  - Stats tab: Win rate, favorite sports, biggest win
  - Settings tab: Notifications, privacy, security

## Responsive Behavior

**Desktop (lg+):**
- Three-column betting events grid
- Visible chat sidebar
- Side-by-side betting slip
- Expanded navigation

**Tablet (md):**
- Two-column events grid
- Collapsible chat
- Bottom sheet betting slip
- Condensed navigation

**Mobile (base):**
- Single column stack
- Hidden chat (toggle icon)
- Full-screen modals
- Hamburger menu

## Interaction Patterns

**Animations:**
- Neon glow pulse on interactive elements (2s cycle)
- Text flicker effect on odds changes
- Slide-in transitions for modals and drawers
- Number count-up animations for stats
- Minimal scroll-based parallax on hero

**Micro-interactions:**
- Button press: Scale down slightly (scale-95)
- Card hover: Glow intensifies, subtle lift
- Loading states: Scanline effect sweeping across
- Success feedback: Brief flash animation
- Bet placed: Confetti particle effect

## Retro UI Elements

- Scanline texture overlay (subtle, 5% opacity)
- CRT screen curvature on main containers (very subtle)
- Pixel-art inspired icons for sports/actions
- ASCII-style decorative borders
- Monospace fonts for all numerical data
- "Digital" countdown timers with segmented display aesthetic
- Terminal-style loading indicators with blinking cursor

## Images

**Hero Background:**
Large atmospheric image suggestion: Abstract digital grid/matrix pattern with neon accents, or futuristic sports arena with cyberpunk lighting. Should be dark with high contrast to support text overlay.

**Event Cards:**
Small thumbnail images for each sporting event (team logos, athlete photos, or sport-specific imagery). Size: 80x80px to 120x120px, positioned in card header area.

**Profile Avatars:**
User avatars throughout chat and profile sections. Default: Geometric/pixelated patterns when no custom avatar set.

All images should be treated with slight noise/grain overlay to maintain retro aesthetic consistency.