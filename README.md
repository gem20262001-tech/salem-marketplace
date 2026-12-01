# SALEM — Сауда жаңа деңгейде

SALEM is a Kazakhstan-focused marketplace connecting customers with verified stores and brands.

## Product scope
- Customer storefront (Kazakh, Russian, English)
- Verified seller onboarding and seller workspace
- Catalog, inventory, cart, checkout and order tracking
- Operator workspace and customer support
- Platform administration, store subscriptions and later advertising
- Delivery-provider integration layer (Yandex partnership is not assumed)

## Stack
- Next.js App Router + TypeScript
- Supabase (Postgres, Auth, Storage)
- Cloudflare/managed hosting (deployment to be configured)

## Local development
1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local` and fill the Supabase public URL and anon key.
3. Run `npm install`.
4. Run `npm run dev`.

## Important
No real stores, inventory, payments, delivery partnership, or customer accounts are represented until connected and verified. Never put service-role keys or payment secrets in browser code.
