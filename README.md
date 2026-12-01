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


## SALEM ADMIN

The founder control center is served by the same Next.js application on a separate hostname:

- Planned marketplace domain: `https://salem.kz` (not configured yet)
- Planned admin domain: `https://admin.salem.kz` (requires domain ownership, DNS, and hosting configuration)

Both applications use the same Supabase project. Admin routes are protected by server-side Supabase authentication, a `profiles.role = 'admin'` check, and database RLS policies. The admin UI is not a substitute for those server/database checks.

### Admin capabilities currently implemented

- Live overview counts from Supabase.
- Store approval/status management.
- Product catalog status management.
- Order fulfillment transitions (payment confirmation is intentionally not manually editable).
- Customer and staff account views.
- Payment and delivery record views.
- Store subscription status records.
- Support inbox with authenticated operator replies.
- Marketplace category creation and visibility.
- Marketplace JSON settings.
- Admin audit log view.

Payment gateways and carrier APIs are not connected. Payment transaction records must come from a verified provider webhook; delivery records are currently operational records only.

### Environment variables

Set these in the hosting provider:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Optional `NEXT_PUBLIC_ADMIN_APP_URL=https://admin.salem.kz`

Never expose a Supabase service-role key in browser variables.

### Provision the founder account

1. Create the founder's user in Supabase Authentication.
2. Confirm the user has a row in `public.profiles`.
3. In the Supabase SQL editor, promote only that exact user by email:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users
  where email = 'FOUNDER_EMAIL'
);
```

Run this only for the founder's verified email. The database trigger blocks role changes from ordinary authenticated clients. Do not share the password with anyone.

### Deployment

Deploy this repository as a Next.js application. Point the main domain and the admin subdomain to the same deployment; the hostname middleware routes `admin.salem.kz` to the isolated `/admin` application. Configure the Supabase environment variables and DNS before enabling public traffic.
