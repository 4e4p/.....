-- Run this once in your Supabase project's SQL Editor.
-- Keep the service-role key server-side only. Never put it in index.html.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null default '',
  price numeric(12,2) not null default 0,
  stock integer not null default 0,
  status text not null default 'Active',
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer text not null default 'Customer',
  product text not null default '',
  amount numeric(12,2) not null default 0,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- No public policies are created. The Vercel API uses the service-role key
-- on the server after admin authentication. Do not expose that key to browsers.