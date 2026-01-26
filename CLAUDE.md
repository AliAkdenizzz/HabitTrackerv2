# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LifeOS (Habitat) is a personal life tracking application built with Next.js 15, TypeScript, and PostgreSQL. It tracks sleep, reading/flow states, workouts (PPL), swimming, vitamins, diet/weight, and daily routines. The UI is in Turkish.

## Development Commands

```bash
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run format:check # Check formatting without changes
```

## Architecture

### Data Flow
- **Primary storage**: PostgreSQL with JSONB columns for flexible tracker data
- **Fallback**: Browser localStorage for offline capability
- **Sync strategy**: Load from database first, fall back to localStorage

### Key Directories
- `app/` - Next.js App Router pages and API routes
- `app/api/auth/` - Authentication endpoints (signup, login, logout, me)
- `app/api/entries/` - Daily entries CRUD (GET by date, POST save, PUT list dates)
- `components/trackers/` - Individual tracker card components (dashboard summary)
- `components/ui/` - Reusable UI primitives
- `hooks/use-daily-data.ts` - Central hook for data management with DB/localStorage sync
- `lib/hooks/use-auth.ts` - Authentication hook
- `lib/auth.ts` - JWT utilities (hash, verify, generate/verify tokens)
- `lib/db.ts` - PostgreSQL connection pool
- `lib/workout-programs.ts` - PPL workout exercise definitions
- `types/index.ts` - TypeScript interfaces for all tracker data types

### Page Pattern: Dashboard vs Detail
Each tracker follows a two-tier pattern:
- **Dashboard Card** (`components/trackers/*-card.tsx`): Summary view with key metrics and navigation button
- **Detail Page** (`app/[tracker]/page.tsx`): Full functionality with all inputs and detailed views

Example: DietCard shows only total calories → `/diet` page has quick-add, manual input, macro table

### Authentication
- JWT-based with HttpOnly cookies
- Token expiry: 7 days (configurable via `JWT_EXPIRES_IN` env var)
- Protected routes enforced by `middleware.ts`
- Password hashing: bcryptjs

### Database Schema
Located in `database/schema.sql`:
- `users` table: id, email (unique), name, password_hash, timestamps
- `daily_entries` table: id, user_id (FK), date, data (JSONB), timestamps
- Unique constraint on (user_id, date)

## Special Input Formats

### Diet/Meal Input
Format: `miktar-birim-isim-yağ-karb-prot-kal`
Example: `1-porsiyon-whey protein-0,3-1,6-19-86`
- Supports Turkish decimal (`,`) and standard (`.`)
- Also supports simple format: `Yemek adı, kalori`

### Day Planner Templates
Located in `components/ui/day-planner.tsx` - predefined day schedules for tomorrow planning.

## Environment Variables

```env
DATABASE_URL=postgresql://username:password@localhost:5432/lifeos
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d  # Optional, defaults to 7d
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Code Style Conventions

- Use functional, declarative TypeScript; avoid classes
- Prefer interfaces over types; avoid enums (use maps)
- Use descriptive variable names with auxiliary verbs (isLoading, hasError)
- Use lowercase with dashes for directories (e.g., `components/auth-wizard`)
- Use named exports for components
- Favor React Server Components; minimize 'use client', 'useEffect', 'setState'
- Mobile-first responsive design with Tailwind CSS
- UI built with Shadcn UI, Radix UI, and Tailwind
