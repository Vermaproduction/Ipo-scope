# IPOScope India

A source-first IPO information and research platform for India's Mainboard and SME primary markets.

## Stack
- Next.js App Router + TypeScript
- Responsive light-theme design system
- Vercel deployment
- Supabase planned for structured, source-attributed records
- Gemini planned for evidence-grounded summaries

## Local development
```bash
npm install
npm run dev
```

## Environment
Copy `.env.example` to `.env.local` for local development. Never commit secrets. Keep `SUPABASE_SECRET_KEY` and `GEMINI_API_KEY` server-side only; never expose them through `NEXT_PUBLIC_` variables.

## Data integrity
The initial interface intentionally shows empty states instead of invented IPOs, subscription figures or GMP values. Production data integrations must record source URL, source type, timestamp, reporting period, units and verification status. GMP is unofficial and must be labelled accordingly.

## Routes
- `/` Overview
- `/ipos` IPO calendar
- `/research` Research workspace
- `/methodology` Data methodology and disclosures

This is an informational platform, not investment advice.
