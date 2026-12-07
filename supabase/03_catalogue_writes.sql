-- Artora · catalogue write privileges
-- Run this once in Supabase → SQL Editor if 01_schema.sql was applied before
-- this fix. It is safe to run more than once.
--
-- Row Level Security policies only decide *which rows* a request may touch.
-- Postgres also requires the role to hold the table privilege itself, and the
-- original grants gave `authenticated` only SELECT on the catalogue. Without
-- these grants the studio dashboard's saves failed with "permission denied for
-- table products", so a painting added in /admin never reached the database and
-- checkout reported "One of the paintings is no longer available".
-- The existing policies still restrict every write to public.is_admin().

grant usage on schema public to anon, authenticated;

grant insert, update, delete on public.categories, public.products, public.product_categories to authenticated;
