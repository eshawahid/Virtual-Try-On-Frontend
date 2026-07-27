# FitLens Frontend

Next.js frontend for FitLens.

## Structure
- `app/`: route pages and layouts
- `components/`: reusable UI/components
- `lib/`: shared utilities (API client, auth helpers)
- `contexts/`: React context providers
- `hooks/`: custom hooks
- `public/`: static assets
- `styles/`: styling resources

## Environment
- `.env.local`
- `.env.local.example`
- Required: `NEXT_PUBLIC_BACKEND_API_BASE_URL`

## Run
- `pnpm install`
- `pnpm dev`
- Open `http://127.0.0.1:3000`
