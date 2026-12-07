-- Artora · Supabase schema
-- Run this whole file once in Supabase → SQL Editor (as the project owner).
-- It creates the tables, relationships, indexes, triggers, Row Level Security
-- policies and the storage bucket used by the storefront.
--
-- Nothing here trusts the browser: prices and totals are computed inside
-- public.create_order(), and only studio admins may write catalogue or order data.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  short text not null default '',
  blurb text not null default '',
  description text not null default '',
  image text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  artist_slug text not null,
  year integer not null default extract(year from now())::int,
  price numeric(10, 2) not null check (price >= 0),
  print_price numeric(10, 2) not null default 0 check (print_price >= 0),
  collection_id text not null references public.categories (id) on delete restrict,
  style text not null default '',
  medium text not null default '',
  materials text not null default '',
  dimensions text not null default '',
  size text not null default 'Medium' check (size in ('Small', 'Medium', 'Large', 'Oversized')),
  orientation text not null default 'Portrait' check (orientation in ('Portrait', 'Landscape', 'Square')),
  colors text[] not null default '{}',
  palette text[] not null default '{}',
  description text not null default '',
  story text not null default '',
  details text[] not null default '{}',
  image_url text not null default '',
  image_alt text not null default '',
  rating numeric(2, 1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  availability text not null default 'In stock' check (availability in ('In stock', 'Made to order', 'Sold out')),
  print_stock integer not null default 0 check (print_stock >= 0),
  edition_size integer not null default 1 check (edition_size >= 1),
  bestseller boolean not null default false,
  new_arrival boolean not null default false,
  limited boolean not null default false,
  exclusive boolean not null default false,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A painting can belong to several collections.
create table if not exists public.product_categories (
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  category_id text not null references public.categories (id) on delete cascade,
  primary key (product_slug, category_id)
);

create table if not exists public.cart (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  edition text not null check (edition in ('Original', 'Print')),
  frame text not null default 'none' check (frame in ('none', 'oak', 'black', 'gilt')),
  quantity integer not null default 1 check (quantity between 1 and 9),
  created_at timestamptz not null default now(),
  unique (user_id, product_slug, edition, frame)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  status text not null default 'Confirmed' check (status in ('Confirmed', 'In studio', 'Shipped', 'Delivered', 'Cancelled')),
  payment_method text not null check (payment_method in ('card', 'transfer', 'studio')),
  payment_label text,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'refunded', 'cancelled')),
  shipping_method text not null default 'Insured standard delivery',
  subtotal numeric(10, 2) not null default 0 check (subtotal >= 0),
  shipping numeric(10, 2) not null default 0 check (shipping >= 0),
  tax numeric(10, 2) not null default 0 check (tax >= 0),
  total numeric(10, 2) not null default 0 check (total >= 0),
  currency text not null default 'USD',
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  address text not null,
  city text not null,
  state text not null,
  postcode text not null,
  country text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_slug text references public.products (slug) on update cascade on delete set null,
  title text not null,
  artist_slug text not null default '',
  image_url text not null default '',
  edition text not null check (edition in ('Original', 'Print')),
  frame text not null default 'none',
  quantity integer not null check (quantity between 1 and 9),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null default '',
  rating integer not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_slug, user_id)
);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_slug)
);

-- ---------------------------------------------------------------------------
-- Indexes

create index if not exists products_collection_idx on public.products (collection_id);
create index if not exists products_artist_idx on public.products (artist_slug);
create index if not exists products_sort_idx on public.products (sort_order);
create index if not exists product_categories_category_idx on public.product_categories (category_id);
create index if not exists cart_user_idx on public.cart (user_id);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_slug);
create index if not exists reviews_product_idx on public.reviews (product_slug);
create index if not exists favorites_product_idx on public.favorites (product_slug);
create index if not exists profiles_email_idx on public.profiles (lower(email));

-- ---------------------------------------------------------------------------
-- Helpers

-- Security definer avoids the recursive policy lookup on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
drop trigger if exists reviews_updated_at on public.reviews;
create trigger reviews_updated_at before update on public.reviews for each row execute function public.set_updated_at();
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

-- Profiles are created by the app (ensureProfile) on first sign-in, because the
-- auth.users table is owned by supabase_auth_admin and is not writable by the
-- migration role. The backfill below still covers accounts created earlier.

-- Backfill profiles for any accounts created before this migration ran (idempotent).
insert into public.profiles (id, full_name, email, role)
select u.id,
       coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(u.email, 'collector'), '@', 1)),
       coalesce(u.email, u.id::text || '@collector.local'),
       'customer'
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Integrity guards (defence in depth on top of RLS)

create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only a studio admin can change a profile role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role before update on public.profiles for each row execute function public.guard_profile_role();

-- On insert a collector can never set themselves as admin; only the studio can.
create or replace function public.guard_profile_role_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.role := 'customer';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role_insert on public.profiles;
create trigger profiles_guard_role_insert before insert on public.profiles for each row execute function public.guard_profile_role_insert();

create or replace function public.guard_product_pricing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.price is distinct from old.price or new.print_price is distinct from old.print_price then
      raise exception 'Only the studio can change painting prices';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_guard_pricing on public.products;
create trigger products_guard_pricing before update on public.products for each row execute function public.guard_product_pricing();

-- Ownership, payment status and totals belong to the studio/checkout, never the customer.
create or replace function public.guard_order_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.user_id is distinct from old.user_id then
      raise exception 'Order ownership cannot be changed';
    end if;
    if new.payment_status is distinct from old.payment_status then
      raise exception 'Payment status cannot be changed';
    end if;
    if new.subtotal is distinct from old.subtotal
       or new.shipping is distinct from old.shipping
       or new.tax is distinct from old.tax
       or new.total is distinct from old.total then
      raise exception 'Order totals cannot be changed';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_integrity on public.orders;
create trigger orders_guard_integrity before update on public.orders for each row execute function public.guard_order_integrity();

-- Keep the denormalised rating on each painting in step with its reviews.
create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text;
begin
  if tg_op = 'DELETE' then
    v_slug := old.product_slug;
  else
    v_slug := new.product_slug;
  end if;
  update public.products p
     set rating = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.product_slug = v_slug), 0),
         review_count = (select count(*) from public.reviews r where r.product_slug = v_slug)
   where p.slug = v_slug;
  return null;
end;
$$;

drop trigger if exists reviews_refresh_rating on public.reviews;
create trigger reviews_refresh_rating after insert or update or delete on public.reviews for each row execute function public.refresh_product_rating();

-- ---------------------------------------------------------------------------
-- Checkout: the browser sends intent only. Prices, availability, totals,
-- ownership and payment status are resolved here from the products table.

create or replace function public.create_order(
  p_items jsonb,
  p_customer jsonb,
  p_payment_method text,
  p_payment_label text,
  p_shipping_method text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := nullif(trim(p_customer ->> 'name'), '');
  v_email text := lower(nullif(trim(p_customer ->> 'email'), ''));
  v_item jsonb;
  v_slug text;
  v_edition text;
  v_frame text;
  v_qty integer;
  v_product public.products%rowtype;
  v_unit numeric(10, 2);
  v_frame_price numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_shipping numeric(10, 2);
  v_express numeric(10, 2) := 0;
  v_tax numeric(10, 2);
  v_total numeric(10, 2);
  v_reference text;
  v_order_id uuid;
  v_lines jsonb := '[]'::jsonb;
begin
  if v_name is null or v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A customer name and a valid email address are required';
  end if;
  if p_payment_method not in ('card', 'transfer', 'studio') then
    raise exception 'Choose a valid payment method';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'Your cart is empty';
  end if;

  -- Every client who buys has a profile row, so their email and name are kept
  -- even if the app-side ensureProfile() call never reached the database.
  if v_uid is not null then
    insert into public.profiles (id, full_name, email, role)
    values (v_uid, coalesce(v_name, ''), v_email, 'customer')
    on conflict (id) do nothing;
  end if;

  v_reference := 'AR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  -- Price the whole cart first and only then write the order, once, with its
  -- final totals. Inserting with zero totals and updating them afterwards
  -- trips guard_order_integrity for a signed-in customer, who is not an admin.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_slug := v_item ->> 'slug';
    v_edition := v_item ->> 'edition';
    v_frame := coalesce(v_item ->> 'frame', 'none');
    v_qty := greatest(1, least(9, coalesce((v_item ->> 'quantity')::int, 1)));

    select * into v_product from public.products where slug = v_slug for update;
    if not found then
      raise exception 'One of the paintings is no longer available';
    end if;
    if v_edition not in ('Original', 'Print') then
      raise exception 'Unknown edition for %', v_product.title;
    end if;

    if v_edition = 'Original' then
      if v_product.availability = 'Sold out' then
        raise exception '% has sold out', v_product.title;
      end if;
      v_qty := 1;
      v_unit := v_product.price;
    else
      if v_product.print_price <= 0 or v_product.print_stock < v_qty then
        raise exception 'There are not enough prints of % left', v_product.title;
      end if;
      v_unit := v_product.print_price;
      update public.products set print_stock = print_stock - v_qty where id = v_product.id;
    end if;

    -- Frame prices mirror FRAMES in src/data.ts; they are never taken from the client.
    v_frame_price := case v_frame when 'oak' then 160 when 'black' then 160 when 'gilt' then 240 else 0 end;
    v_unit := v_unit + v_frame_price;

    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_slug', v_product.slug,
      'title', v_product.title,
      'artist_slug', v_product.artist_slug,
      'image_url', v_product.image_url,
      'edition', v_edition,
      'frame', v_frame,
      'quantity', v_qty,
      'unit_price', v_unit,
      'line_total', v_unit * v_qty
    ));

    v_subtotal := v_subtotal + (v_unit * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= 500 then 0 else 45 end;
  if p_shipping_method = 'express' then
    v_express := 90;
  end if;
  v_tax := round(v_subtotal * 0.08, 2);
  v_total := round(v_subtotal + v_shipping + v_express + v_tax, 2);

  insert into public.orders (
    reference, user_id, status, payment_method, payment_label, payment_status, shipping_method,
    subtotal, shipping, tax, total, currency,
    customer_name, customer_email, customer_phone, address, city, state, postcode, country, notes
  ) values (
    v_reference, v_uid, 'Confirmed', p_payment_method, coalesce(nullif(p_payment_label, ''), p_payment_method), 'pending',
    case when p_shipping_method = 'express' then 'Express art courier' else 'Insured standard delivery' end,
    v_subtotal, v_shipping + v_express, v_tax, v_total, 'USD',
    v_name, v_email, p_customer ->> 'phone', coalesce(p_customer ->> 'address', ''), coalesce(p_customer ->> 'city', ''),
    coalesce(p_customer ->> 'state', ''), coalesce(p_customer ->> 'postcode', ''), coalesce(p_customer ->> 'country', ''), p_notes
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_slug, title, artist_slug, image_url, edition, frame, quantity, unit_price, line_total)
  select
    v_order_id,
    v_line ->> 'product_slug',
    v_line ->> 'title',
    v_line ->> 'artist_slug',
    v_line ->> 'image_url',
    v_line ->> 'edition',
    v_line ->> 'frame',
    (v_line ->> 'quantity')::int,
    (v_line ->> 'unit_price')::numeric,
    (v_line ->> 'line_total')::numeric
  from jsonb_array_elements(v_lines) as v_line;

  if v_uid is not null then
    delete from public.cart where user_id = v_uid;
  end if;

  return jsonb_build_object(
    'id', v_reference,
    'reference', v_reference,
    'totals', jsonb_build_object('subtotal', v_subtotal, 'shipping', v_shipping + v_express, 'tax', v_tax, 'total', v_total)
  );
end;
$$;

grant execute on function public.create_order(jsonb, jsonb, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.cart enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;

-- profiles: a collector sees and edits only their own row; admins see everyone.
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles update own or admin" on public.profiles;
create policy "profiles update own or admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles
  for insert to authenticated with check (id = auth.uid());

drop policy if exists "profiles admin delete" on public.profiles;
create policy "profiles admin delete" on public.profiles
  for delete to authenticated using (public.is_admin());

-- catalogue: readable by everyone (including signed-out visitors), writable by the studio.
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select to anon, authenticated using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select to anon, authenticated using (true);
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product categories public read" on public.product_categories;
create policy "product categories public read" on public.product_categories for select to anon, authenticated using (true);
drop policy if exists "product categories admin write" on public.product_categories;
create policy "product categories admin write" on public.product_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- cart: strictly personal.
drop policy if exists "cart owner read" on public.cart;
create policy "cart owner read" on public.cart for select to authenticated using (user_id = auth.uid());
drop policy if exists "cart owner insert" on public.cart;
create policy "cart owner insert" on public.cart for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cart owner update" on public.cart;
create policy "cart owner update" on public.cart for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "cart owner delete" on public.cart;
create policy "cart owner delete" on public.cart for delete to authenticated using (user_id = auth.uid());

-- favorites: strictly personal.
drop policy if exists "favorites owner read" on public.favorites;
create policy "favorites owner read" on public.favorites for select to authenticated using (user_id = auth.uid());
drop policy if exists "favorites owner insert" on public.favorites;
create policy "favorites owner insert" on public.favorites for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "favorites owner delete" on public.favorites;
create policy "favorites owner delete" on public.favorites for delete to authenticated using (user_id = auth.uid());

-- orders: read your own history; only the studio can read all, update or delete.
-- Orders are created exclusively through public.create_order() (no insert policy).
drop policy if exists "orders read own or admin" on public.orders;
create policy "orders read own or admin" on public.orders
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders admin delete" on public.orders;
create policy "orders admin delete" on public.orders
  for delete to authenticated using (public.is_admin());

drop policy if exists "order items read own or admin" on public.order_items;
create policy "order items read own or admin" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- reviews: public reading, one review per collector per painting.
drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "reviews author insert" on public.reviews;
create policy "reviews author insert" on public.reviews for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "reviews author update" on public.reviews;
create policy "reviews author update" on public.reviews for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "reviews author delete" on public.reviews;
create policy "reviews author delete" on public.reviews for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Grants (RLS still decides which rows are visible)

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_categories, public.reviews to anon, authenticated;
grant select, insert, update, delete on public.cart, public.favorites to authenticated;
grant insert, update, delete on public.reviews to authenticated;
-- Policies only filter rows; the studio dashboard still needs the underlying
-- table privileges to insert, edit or delete catalogue entries. Every write is
-- then checked against public.is_admin() by the policies above.
grant insert, update, delete on public.categories, public.products, public.product_categories to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public read, studio-only writes.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('paintings', 'paintings', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public;

drop policy if exists "paintings public read" on storage.objects;
create policy "paintings public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'paintings');

drop policy if exists "paintings admin insert" on storage.objects;
create policy "paintings admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'paintings' and public.is_admin());

drop policy if exists "paintings admin update" on storage.objects;
create policy "paintings admin update" on storage.objects
  for update to authenticated using (bucket_id = 'paintings' and public.is_admin()) with check (bucket_id = 'paintings' and public.is_admin());

drop policy if exists "paintings admin delete" on storage.objects;
create policy "paintings admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'paintings' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Studio access: sign up normally at /login, then mark that account as admin.
--   update public.profiles set role = 'admin' where email = 'you@yourstudio.com';
