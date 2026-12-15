-- supabase/migrations/001_initial_schema.sql

create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or sale_price >= 0),
  category_id uuid references public.categories(id) on delete set null,
  main_image text,
  additional_images text[] default '{}',
  sizes text[] default '{}',
  colors text[] default '{}',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_limited_edition boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text not null,
  city text,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  order_status text not null default 'pending' check (order_status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  payment_method text not null default 'whatsapp' check (payment_method in ('whatsapp','cod','online')),
  whatsapp_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  selected_size text,
  selected_color text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  subtotal numeric(10,2) not null check (subtotal >= 0)
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscribed_at timestamptz not null default now(),
  is_active boolean not null default true
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

-- indexes
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active);
create index if not exists idx_products_featured on public.products(is_featured);
create index if not exists idx_orders_status on public.orders(order_status);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated
before update on public.products
for each row execute function public.set_updated_at();

-- auto-create profile on signup; force customer role
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.profiles enable row level security;

-- helper: is admin
create or replace function public.is_admin()
returns boolean as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$ language sql security definer;

-- categories policies
create policy "categories public read active" on public.categories
  for select using (is_active = true);
create policy "categories admin all" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- products policies
create policy "products public read active" on public.products
  for select using (is_active = true);
create policy "products admin all" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- orders: customers insert own; read own; admins all
create policy "orders customer insert" on public.orders
  for insert with check (true);
create policy "orders customer read own" on public.orders
  for select using (customer_email = auth.jwt() ->> 'email' or public.is_admin());
create policy "orders admin all" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- order_items: insert with order; read via order
create policy "order_items insert" on public.order_items
  for insert with check (true);
create policy "order_items read" on public.order_items
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and (o.customer_email = auth.jwt() ->> 'email' or public.is_admin()))
  );
create policy "order_items admin all" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- newsletter: public insert, admin manage
create policy "newsletter public insert" on public.newsletter_subscribers
  for insert with check (true);
create policy "newsletter admin read" on public.newsletter_subscribers
  for select using (public.is_admin());
create policy "newsletter admin all" on public.newsletter_subscribers
  for all using (public.is_admin()) with check (public.is_admin());

-- profiles: user reads/updates own; cannot set admin (role fixed by trigger/default)
create policy "profiles own read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profiles admin all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());
EOF
echo created