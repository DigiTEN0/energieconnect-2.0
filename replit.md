# EnergieLabel CRM

## Overview
A professional CRM platform for energy label companies in the Netherlands. The application helps manage energy label dossiers efficiently, from request to delivery, including planning, client communication, and reporting.

## Tech Stack
- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack React Query
- **Routing**: React Router DOM v6
- **Forms**: React Hook Form with Zod validation

## Project Structure
```
src/
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui base components
│   ├── layout/      # Layout components (Sidebar, DashboardLayout)
│   └── dashboard/   # Dashboard-specific components
├── contexts/        # React contexts (AuthContext)
├── pages/           # Page components
│   ├── Index.tsx    # Landing page
│   ├── Login.tsx    # Login page
│   ├── Dashboard.tsx # Main dashboard
│   └── PublicRequestForm.tsx # Public request form
├── hooks/           # Custom React hooks
└── lib/             # Utility functions
```

## Development
- Run `npm run dev` to start the development server on port 5000
- Run `npm run build` to build for production

## Deployment
Configured for static deployment. The build output goes to the `dist` folder.

## Recent Changes
- 2026-01-14: Migrated from Lovable to Replit environment
  - Updated Vite config to use port 5000 and allow all hosts
  - Configured deployment for static hosting
