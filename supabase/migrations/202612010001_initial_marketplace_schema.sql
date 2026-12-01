-- SALEM initial marketplace schema
-- Run via Supabase migrations. All public catalog visibility is restricted to
-- active products belonging to approved stores. Privileged operations belong
-- in trusted server-side code, never in the browser.

create extension if not exists pgcrypto;

create type public.account_role as enum ('customer','seller','operator','admin');
create type public.store_status as enum ('pending','approved','rejected','suspended');
create type public.product_status as enum ('draft','active','archived');
create type public.order_status as enum ('pending_payment','paid','processing','shipped','delivered','cancelled','refunded');
create type public.subscription_status as enum ('trialing','active','past_due','cancelled','expired');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  preferred_locale text not null default 'kk' check (preferred_locale in ('kk','ru','en')),
  role public.account_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  name text not null,
  legal_name text,
  bin text,
  description text,
  logo_path text,
  contact_email text,
  contact_phone text,
  status public.store_status not null default 'pending',
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  title_kk text not null,
  title_ru text,
  title_en text,
  description_kk text,
  description_ru text,
  description_en text,
  sku text,
  price_kzt numeric(14,2) not null check (price_kzt >= 0),
  compare_at_price_kzt numeric(14,2) check (compare_at_price_kzt is null or compare_at_price_kzt >= price_kzt),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  category_slug text not null,
  status public.product_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(store_id, sku)
);
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.store_subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  plan_code text not null,
  status public.subscription_status not null default 'trialing',
  price_kzt numeric(14,2) not null check (price_kzt >= 0),
  billing_period text not null check (billing_period in ('monthly','yearly')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  provider text,
  provider_subscription_id text,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'pending_payment',
  currency text not null default 'KZT' check (currency = 'KZT'),
  subtotal_kzt numeric(14,2) not null default 0 check (subtotal_kzt >= 0),
  delivery_fee_kzt numeric(14,2) not null default 0 check (delivery_fee_kzt >= 0),
  total_kzt numeric(14,2) not null default 0 check (total_kzt >= 0),
  delivery_address jsonb,
  delivery_provider text,
  delivery_tracking_code text,
  payment_provider text,
  payment_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  store_id uuid not null references public.stores(id) on delete restrict,
  product_title_snapshot text not null,
  unit_price_kzt numeric(14,2) not null check (unit_price_kzt >= 0),
  quantity integer not null check (quantity > 0),
  line_total_kzt numeric(14,2) not null check (line_total_kzt >= 0),
  created_at timestamptz not null default now()
);
create table public.support_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  assigned_operator_id uuid references public.profiles(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  subject text not null,
  status text not null default 'open' check (status in ('open','waiting','resolved','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.support_conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index products_store_status_idx on public.products(store_id, status);
create index products_category_idx on public.products(category_slug);
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index support_conversations_customer_idx on public.support_conversations(customer_id, created_at desc);
create index support_messages_conversation_idx on public.support_messages(conversation_id, created_at);

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.store_subscriptions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;

create policy "profiles_select_self" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles_update_self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "stores_public_approved" on public.stores for select to anon, authenticated using (status = 'approved');
create policy "stores_owner_select" on public.stores for select to authenticated using (owner_id = auth.uid());
create policy "stores_owner_insert_pending" on public.stores for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');
create policy "stores_owner_update_pending" on public.stores for update to authenticated using (owner_id = auth.uid() and status = 'pending') with check (owner_id = auth.uid() and status = 'pending');

create policy "products_public_active_from_approved_stores" on public.products for select to anon, authenticated using (
  status = 'active' and exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved')
);
create policy "products_store_owner_select" on public.products for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
);
create policy "products_store_owner_insert" on public.products for insert to authenticated with check (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid() and s.status = 'approved')
);
create policy "products_store_owner_update" on public.products for update to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
) with check (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
);

create policy "product_images_public_visible" on public.product_images for select to anon, authenticated using (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id where p.id = product_id and p.status = 'active' and s.status = 'approved')
);
create policy "product_images_owner_manage" on public.product_images for all to authenticated using (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id where p.id = product_id and s.owner_id = auth.uid())
) with check (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id where p.id = product_id and s.owner_id = auth.uid())
);
create policy "subscriptions_owner_select" on public.store_subscriptions for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
);
create policy "orders_customer_select" on public.orders for select to authenticated using (customer_id = auth.uid());
create policy "orders_customer_insert" on public.orders for insert to authenticated with check (customer_id = auth.uid() and status = 'pending_payment');
create policy "order_items_customer_select" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
);
create policy "support_conversation_customer_select" on public.support_conversations for select to authenticated using (customer_id = auth.uid());
create policy "support_conversation_customer_insert" on public.support_conversations for insert to authenticated with check (customer_id = auth.uid());
create policy "support_messages_participant_select" on public.support_messages for select to authenticated using (
  exists (select 1 from public.support_conversations c where c.id = conversation_id and c.customer_id = auth.uid())
);
create policy "support_messages_customer_insert" on public.support_messages for insert to authenticated with check (
  sender_id = auth.uid() and exists (select 1 from public.support_conversations c where c.id = conversation_id and c.customer_id = auth.uid())
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
