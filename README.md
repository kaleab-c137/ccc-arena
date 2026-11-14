# CCC ARENA — Gaming Platform

CCC Arena is Ethiopia's premier esports, game discovery, and gaming community platform. Built for competitive players, indie game creators, and local communities, CCC Arena provides real-time matchmaking, live tournament registration, developer spotlights, interactive 3D visual environments, and integrated gaming credits.

---

## Tech Stack

- **Frontend Framework**: React 19 & TypeScript 5.7
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **3D Graphics & Visuals**: Three.js 0.187 (with code-split dynamic loading)
- **Backend & Database**: Supabase (PostgreSQL, Realtime Messaging, Row-Level Security, Auth)
- **Build Tooling**: Vite 8 & oxfmt
- **Fonts**: Instrument Sans, Instrument Serif, JetBrains Mono

---

## Project Structure

The project has been restructured into a modular, scalable architecture separating UI primitives, layout containers, 3D scenes, custom hooks, business services, and isolated page components:

```
├── public/                     # Static assets, fonts, icons, manifest
├── src/
│   ├── components/             # Reusable modular components
│   │   ├── layout/             # Shell components (Header, Footer, Loader, Modals, PageWipe)
│   │   ├── scene/              # Three.js 3D visualizer & lazy loader
│   │   └── ui/                 # Atomic UI primitives (GameCard, Spot, Rise, Magnetic, Counter, etc.)
│   ├── hooks/                  # Custom React hooks (useAuth, useAddisClock)
│   ├── lib/                    # Supabase client, mock fallbacks, utilities
│   ├── pages/                  # Modular routed views (12 distinct views)
│   │   ├── Admin.tsx           # Tournament & platform management
│   │   ├── Communities.tsx     # Guilds, regional squads, Ethiopian hubs
│   │   ├── Developers.tsx      # Addis indie game submissions & dev SDK
│   │   ├── Games.tsx           # Game discovery & filtering
│   │   ├── Guide.tsx           # AI-assisted gaming assistant & loadout advice
│   │   ├── Home.tsx            # Hero, featured tournaments, Addis spotlight, stats
│   │   ├── LFG.tsx             # Looking for group & team finder
│   │   ├── Live.tsx            # Live Ethiopian streams & broadcasts
│   │   ├── Messages.tsx        # Realtime direct & group messaging
│   │   ├── Players.tsx         # Player discovery & leaderboard
│   │   ├── Profile.tsx         # User profile, match history, achievements
│   │   └── Tournaments.tsx     # Live bracket, tournament registrations
│   ├── services/               # API & Supabase data abstraction layer
│   ├── types/                  # Central TypeScript interfaces & database schemas
│   ├── App.tsx                 # Root coordinator & view state manager
│   ├── data.ts                 # Platform constants, navigation, seed data
│   ├── index.css               # Global styles, Tailwind v4 theme, font variables
│   └── main.tsx                # React entrypoint
├── index.html                  # HTML entrypoint
├── package.json                # Project dependencies and npm scripts
├── tsconfig.json               # TypeScript compiler configuration
├── vercel.json                 # Vercel SPA routing rewrite rules
└── vite.config.ts              # Vite configuration with React & Tailwind plugins
```

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v20+ recommended
- **npm** or **pnpm**

### 2. Environment Setup
Create a `.env.local` file at the root of the project (copy from `.env.example`):

```bash
cp .env.example .env.local
```

Configure your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
```

### 3. Installation
Install project dependencies:
```bash
npm install
```

### 4. Development Server
Start the local Vite development server:
```bash
npm run dev
```
The application will be accessible at `http://localhost:5173` (or `http://localhost:8443` depending on environment configuration).

### 5. Production Build
Verify TypeScript types and compile the optimized production bundle:
```bash
npm run build
```
Production assets are generated in the `dist/` directory with code splitting for 3D assets and fonts.

### 6. Preview Production Build
Preview the generated production build locally:
```bash
npm run preview
```

---

## Deployment to Vercel

### Option 1: Automatic Deployments via GitHub (Recommended)
1. Push your changes to your GitHub repository (`main` branch).
2. Go to the [Vercel Dashboard](https://vercel.com).
3. Import or link your GitHub repository (`kaleab-c137/ccc-arena`).
4. Set the Framework Preset to **Vite**.
5. Add the Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
6. Click **Deploy**. Subsequent pushes to `main` will trigger automatic deployments.

### Option 2: Manual CLI Deployment
If using the Vercel CLI:
1. Authenticate with Vercel:
   ```bash
   npx vercel login
   ```
2. Link your local project:
   ```bash
   npx vercel link
   ```
3. Deploy to production:
   ```bash
   npx vercel --prod
   ```

---

## License
Private & Proprietary — CCC Arena Gaming Platform.

