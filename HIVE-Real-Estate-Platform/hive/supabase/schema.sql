-- HIVE Real Estate Platform — PostgreSQL / Supabase Migration Schema
-- Run this migration in your Supabase SQL Editor or PostgreSQL database when deploying to cloud Postgres.

create extension if not exists "pgcrypto";

-- Users profile extension linked to auth.users (Supabase Auth)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'buyer' check (role in ('buyer','tenant','seller','landlord','agent','admin')),
  full_name text not null,
  phone text default '',
  whatsapp text default '',
  avatar_url text default '',
  bio text default '',
  city text default '',
  company text default '',
  notification_email boolean not null default true,
  notification_sms boolean not null default false,
  theme text not null default 'system',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(user_id) on delete cascade,
  agency_name text not null default 'HIVE Premier Realty',
  license_number text default '',
  specialization text default 'Luxury Residential',
  experience_years integer not null default 5,
  rating numeric(3,2) not null default 4.80,
  reviews_count integer not null default 0,
  total_sales integer not null default 0,
  languages text default 'English',
  verified boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  owner_id uuid not null references public.profiles(user_id) on delete cascade,
  agent_id uuid references public.agents(id) on delete set null,
  title text not null,
  description text not null,
  listing_type text not null check (listing_type in ('buy','rent')),
  property_type text not null check (property_type in ('apartment','villa','house','plot','commercial','office','shop')),
  status text not null default 'pending' check (status in ('active','pending','sold','rented','rejected')),
  verified boolean not null default false,
  featured boolean not null default false,
  price numeric(14,2) not null check (price > 0),
  price_unit text not null default 'total',
  currency text not null default 'USD',
  address text not null,
  locality text default '',
  city text not null,
  state text default '',
  country text not null default 'United States',
  postal_code text default '',
  latitude double precision not null default 34.0522,
  longitude double precision not null default -118.2437,
  bedrooms integer not null default 0,
  bathrooms numeric(4,1) not null default 0,
  area_sqft numeric(12,2) not null default 0,
  lot_size_sqft numeric(12,2) not null default 0,
  year_built integer default 2024,
  parking_spaces integer not null default 0,
  floors integer not null default 1,
  floor_number integer not null default 0,
  furnishing text not null default 'semi-furnished' check (furnishing in ('furnished','semi-furnished','unfurnished')),
  facing text default 'South-East',
  floor_plan_url text default '',
  nearby_places_json jsonb not null default '[]'::jsonb,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  caption text default '',
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.property_amenities (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  name text not null,
  category text default 'General'
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references public.profiles(user_id) on delete set null,
  agent_id uuid references public.agents(id) on delete set null,
  name text not null,
  email text not null,
  phone text default '',
  message text not null,
  inquiry_type text not null default 'info' check (inquiry_type in ('info','whatsapp','call','offer')),
  status text not null default 'new' check (status in ('new','contacted','qualified','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references public.profiles(user_id) on delete set null,
  agent_id uuid references public.agents(id) on delete set null,
  visitor_name text not null,
  visitor_email text not null,
  visitor_phone text default '',
  visit_date date not null,
  visit_time text not null,
  visit_mode text not null default 'in_person' check (visit_mode in ('in_person','video')),
  notes text default '',
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  agent_id uuid references public.agents(id) on delete set null,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text default '',
  comment text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info',
  link text default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.property_views (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references public.profiles(user_id) on delete set null,
  session_key text default '',
  viewed_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reporter_id uuid references public.profiles(user_id) on delete set null,
  reason text not null,
  details text default '',
  status text not null default 'open' check (status in ('open','reviewed','resolved','dismissed')),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_properties_listing_status on public.properties(listing_type, status);
create index if not exists idx_properties_city on public.properties(city);
create index if not exists idx_properties_type on public.properties(property_type);
create index if not exists idx_properties_price on public.properties(price);
create index if not exists idx_favorites_user on public.favorites(user_id);
create index if not exists idx_inquiries_agent on public.inquiries(agent_id);
create index if not exists idx_appointments_user on public.appointments(user_id);

-- Row Level Security (RLS)
alter table public.properties enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.appointments enable row level security;
alter table public.notifications enable row level security;

create policy "Public can view active properties" on public.properties
  for select using (status = 'active' or auth.uid() = owner_id);

create policy "Owners can insert properties" on public.properties
  for insert with check (auth.uid() = owner_id);

create policy "Owners can update own properties" on public.properties
  for update using (auth.uid() = owner_id);

create policy "Users manage own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users read own notifications" on public.notifications
  for select using (auth.uid() = user_id);
