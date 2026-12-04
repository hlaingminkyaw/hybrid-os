# Project Backlog: Myanmar Hybrid Multi-Vendor Marketplace + AI

> **Target:** Web-based Hybrid Marketplace for Myanmar small/medium Online Shops (OS)
> **Tech Stack:** Next.js (App Router, TypeScript), Neon (Serverless PostgreSQL), Drizzle ORM, Tailwind CSS + Shadcn UI
> **Local Context:** MMK Currency, VPN-free fast loading, Manual Payment Slip Verification (KBZPay/WavePay/MMQR) for MVP

---

## 🤖 Instructions for AI Coding Assistant (Claude / Antigravity)
1. **Work Atomically:** Focus on **one task ID** at a time (e.g., `T-1.1`). Do not jump ahead to future phases unless asked.
2. **Follow Architecture:** Keep business logic separated (Repository/Service pattern) and maintain strict TypeScript types.
3. **Update Progress:** Once a task is implemented and verified, mark it as `[x]` in this file.
4. **Local Constraints:** Always format prices in `MMK` (e.g., `15,000 MMK`), optimize images for low-bandwidth Myanmar internet, and support UTF-8 Burmese text cleanly.

---

## Phase 1: Foundation & Setup (P0 — MVP Core)
*Goal: Project scaffolding, Neon DB connection, Authentication, and Role-based access.*

- [x] **T-1.1:** Initialize Next.js (App Router, TypeScript, Tailwind CSS) and configure Shadcn UI base components.
- [x] **T-1.2:** Configure Neon PostgreSQL connection and set up Drizzle ORM (`drizzle.config.ts`, `db/index.ts`).
- [x] **T-1.3:** Design & migrate core database schema: `users`, `shops`, `categories`, `products`, `orders`, `payment_slips`, and `ai_usage_logs`.
- [x] **T-1.4:** Implement Authentication (Email/Password or Phone/OTP-ready structure) with Role-Based Access Control (`BUYER`, `SELLER`, `ADMIN`).
- [x] **T-1.5:** Create base layout templates: Public Storefront Navbar/Footer, Seller Dashboard Sidebar, and Admin Panel Layout.

---

## Phase 2: Seller (OS) & Product Catalog (P0 — MVP Core)
*Goal: Allow small OS owners to onboard easily and list their products.*

- [x] **T-2.1:** Build Seller Onboarding & Shop Profile CRUD (Shop name, bio, logo, location/township, and Direct Contact links: Messenger, Viber, Phone).
- [x] **T-2.2:** Set up image upload pipeline (e.g., Uploadthing / Cloudinary / R2) with automatic compression for fast loading.
- [x] **T-2.3:** Build Product CRUD for Sellers (Title, Description, Price in MMK, Category, Stock status, Images, and Hybrid Mode toggle).
- [x] **T-2.4:** Build Public Marketplace Home & Category Browse pages with basic keyword search and MMK price filtering.
- [x] **T-2.5:** Build Product Detail Page (PDP) displaying product info, shop details, and dynamic action buttons based on Hybrid Mode.

---

## Phase 3: Hybrid Marketplace Flows & Monetization (P1 — Core Value)
*Goal: Implement both Flow A (In-Platform Order) and Flow B (Paid Direct Connect / Boost).*

### Flow A: In-Platform Order / Inquiry
- [x] **T-3.1:** Build Buyer "Order / Inquiry" modal & submission flow on Product Detail Page (Customer name, phone, delivery township, quantity, note).
- [x] **T-3.2:** Build Seller Order Management Dashboard (View incoming orders, update status: `PENDING` -> `CONFIRMED` -> `DELIVERED` / `CANCELLED`).
- [x] **T-3.3:** Build Buyer Order History page to track order statuses.

### Flow B: Paid Direct Connect & Boost (Manual Slip Verification)
- [x] **T-3.4:** Define Monetization Plans table/config (e.g., *Direct Contact Unlock Monthly Plan*, *7-Day Product Boost*).
- [x] **T-3.5:** Build Seller Upgrade / Boost Checkout page showing platform KBZPay / WavePay / MMQR details and a **Payment Slip Image Upload** form (with transaction last-6-digits input).
- [x] **T-3.6:** Build Admin Payment Verification Queue (View uploaded slips, Approve or Reject with reason).
- [x] **T-3.7:** Implement automated entitlement logic: Once Admin approves a slip, automatically unlock `Direct Contact` buttons (Messenger/Viber/Phone) on the seller's listings and/or apply `Featured/Boosted` badge & top sorting.

---

## Phase 4: AI Integration (P1 — Core Value)
*Goal: Deliver practical AI value that saves time for Myanmar OS owners.*

- [x] **T-4.1:** Set up AI API route (Claude / Gemini / OpenAI SDK) with server-side environment variables and error handling.
- [x] **T-4.2:** Build **AI Listing Helper** inside the "Add/Edit Product" form: Seller inputs basic keywords (e.g., "ကုတ်အင်္ကျီ အမဲ ၂၅၀၀၀ free size") and AI generates a clean Burmese/English title, engaging description, and search tags.
- [x] **T-4.3:** Implement AI Usage Quota / Rate Limiting per seller (`ai_usage_logs`) to control API costs (e.g., 5 free generations/day for free sellers, higher limit for paid sellers).

---

## Phase 5: Polish & Launch Readiness (P1)
*Goal: Ensure mobile usability, trust, and smooth performance in Myanmar.*

- [x] **T-5.1:** Mobile-first UI audit (ensure all Seller & Buyer flows work smoothly on small mobile screens).
- [x] **T-5.2:** Add Trust & Moderation basics (Admin ability to hide/ban spam listings or unverified shops; "Verified OS" badge).
- [x] **T-5.3:** Performance optimization (Next.js Image optimization, pagination/infinite scroll, skeleton loaders).
- [x] **T-5.4:** Deploy MVP to Vercel/Cloudflare and verify connection with Neon Production branch.

---

## Icebox / Post-MVP Backlog (P2 — Later)
*Do not build these until MVP is live and validated with initial OS sellers.*

- [x] **T-6.1:** Natural Language **Burmese Smart Search** (e.g., "၃ သောင်းအောက် မွေးနေ့လက်ဆောင်") using vector embeddings (`pgvector` on Neon).
- [x] **T-6.2:** AI Auto-Reply / FAQ Assistant for common buyer questions (size, delivery fee, payment).
- [ ] **T-6.3:** Automated MMQR / Local Payment Gateway API integration (replacing manual slip verification).
- [ ] **T-6.4:** Seller Analytics Dashboard (views, direct contact clicks, order conversion rate).
- [ ] **T-6.5:** PWA (Progressive Web App) or React Native mobile app wrapper.


