-- 04_create_order_fix.sql
-- Fixes: "Order totals cannot be changed" at checkout for signed-in clients.
--
-- create_order() used to insert the order with 0 totals and then UPDATE it with
-- the real totals. The guard_order_integrity trigger blocks non-admins from
-- changing order totals, and a signed-in customer is not an admin, so that
-- update raised the exception. Guests passed because auth.uid() was null.
--
-- The function now prices the cart first, writes the order once with its final
-- totals, and guarantees a profiles row (name + email) for the buyer.
--
-- Safe to run more than once. Paste this whole file into the Supabase SQL Editor.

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
