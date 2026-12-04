# Hybrid OS — Myanmar Hybrid Multi-Vendor Marketplace + AI

Web-based Hybrid Marketplace for Myanmar small/medium Online Shops (OS).

- **Stack:** Next.js 16 (App Router, TypeScript), Neon Serverless PostgreSQL (Singapore), Drizzle ORM, Better Auth, Tailwind CSS v4 + Shadcn UI, Gemini AI
- **Local Context:** MMK currency formatting, Burmese UTF-8 (`Noto Sans Myanmar`), browser WebP auto-compression, manual KBZPay / WavePay / MMQR payment slip verification

## Local Development

```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL, BETTER_AUTH_SECRET, GEMINI_API_KEY
npm run db:migrate           # push Drizzle migrations to Neon
npm run db:seed              # seed default Myanmar marketplace categories
npm run dev                  # http://localhost:3000
```

Promote an account to `ADMIN`:
```bash
npm run user:make-admin -- admin@example.com
```

## Production Deployment (Vercel + Neon Singapore)

`vercel.json` pins serverless functions to **Singapore (`sin1`)** to match Neon's Singapore (`ap-southeast-1`) region for fast loading from Myanmar.

1. Push this repository to GitHub and import into [Vercel](https://vercel.com/new).
2. Add these Environment Variables in Vercel Project Settings:
   - `DATABASE_URL` — Neon **Production** branch pooled connection string (rotate password before launch!)
   - `BETTER_AUTH_SECRET` — generate fresh with `openssl rand -base64 32`
   - `BETTER_AUTH_URL` — your production URL (e.g. `https://hybrid-os.vercel.app`)
   - `GEMINI_API_KEY` — Google AI Studio key for AI Listing Helper
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — required in serverless production (Vercel filesystem is read-only)
   - Optional: `NEXT_PUBLIC_KPAY_NAME`, `NEXT_PUBLIC_KPAY_PHONE`, `NEXT_PUBLIC_WAVEPAY_NAME`, `NEXT_PUBLIC_WAVEPAY_PHONE`, `NEXT_PUBLIC_MMQR_NAME`, `NEXT_PUBLIC_MMQR_ID`
3. Deploy and verify `https://<your-domain>/api/health` returns `{"status":"ok","database":"connected"}`.
