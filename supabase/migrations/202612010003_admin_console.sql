-- SALEM admin operations, shared marketplace database.
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  provider text,
  provider_reference text,
  amount_kzt numeric(14,2) not null default 0 check (amount_kzt >= 0),
  status text not null default 'pending' check (status in ('pending','authorized','paid','failed','refunded','partially_refunded')),
  currency text not null default 'KZT' check (currency = 'KZT'),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists payment_transactions_created_idx on public.payment_transactions(created_at desc);

create table if not exists public.delivery_shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  provider text,
  tracking_code text,
  status text not null default 'pending' check (status in ('pending','quoted','booked','picked_up','in_transit','delivered','failed','cancelled')),
  cost_kzt numeric(14,2) check (cost_kzt is null or cost_kzt >= 0),
  tracking_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists delivery_shipments_created_idx on public.delivery_shipments(created_at desc);

create table if not exists public.marketplace_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_kk text not null,
  name_ru text not null,
  name_en text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.delivery_shipments enable row level security;
alter table public.marketplace_categories enable row level security;
alter table public.marketplace_settings enable row level security;

create or replace function public.is_salem_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'::public.account_role
  );
$$;
revoke all on function public.is_salem_admin() from public;
grant execute on function public.is_salem_admin() to authenticated;

create policy "profiles_admin_read" on public.profiles for select to authenticated using (public.is_salem_admin());
create policy "stores_admin_all" on public.stores for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "products_admin_all" on public.products for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "product_images_admin_all" on public.product_images for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "subscriptions_admin_all" on public.store_subscriptions for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "orders_admin_all" on public.orders for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "order_items_admin_all" on public.order_items for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "support_conversations_admin_all" on public.support_conversations for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "support_messages_admin_all" on public.support_messages for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "audit_logs_admin_read" on public.admin_audit_logs for select to authenticated using (public.is_salem_admin());
create policy "audit_logs_admin_insert" on public.admin_audit_logs for insert to authenticated with check (public.is_salem_admin() and actor_id = auth.uid());
create policy "payments_admin_all" on public.payment_transactions for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "shipments_admin_all" on public.delivery_shipments for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "categories_public_read" on public.marketplace_categories for select to anon, authenticated using (is_active = true);
create policy "categories_admin_all" on public.marketplace_categories for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());
create policy "settings_admin_all" on public.marketplace_settings for all to authenticated using (public.is_salem_admin()) with check (public.is_salem_admin());

