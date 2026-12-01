-- Dashboard logins live in Supabase Auth (Authentication → Users).
-- The email is the username. Do not store those passwords in these tables.
-- The first admin is added in the Supabase dashboard. Further logins are created from Settings.

create table if not exists menu_items (
  id text primary key,
  section text not null,
  tone text not null default 'gold',
  name text not null,
  detail text not null default '',
  price text not null,
  diet text default '',
  sort int not null default 0
);

create table if not exists inquiries (
  id text primary key,
  source text not null default 'website',
  kind text not null,
  customer_name text not null,
  email text default '',
  phone text default '',
  subject text default '',
  message text default '',
  guests int,
  visit_date text,
  visit_time text,
  amount int default 0,
  payment_type text default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists staff (
  id text primary key,
  name text not null,
  role text not null,
  phone text default '',
  shift text default 'Day'
);

create table if not exists transactions (
  id text primary key,
  inquiry_id text,
  customer_name text not null,
  amount int not null,
  payment_type text default '',
  created_at timestamptz not null default now()
);

create table if not exists app_settings (
  id int primary key,
  restaurant_name text,
  admin_name text,
  admin_email text,
  password_hash text
);

create table if not exists admin_sessions (
  token text primary key,
  created_at timestamptz not null default now()
);

alter table menu_items enable row level security;
alter table inquiries add column if not exists source text not null default 'website';

alter table inquiries enable row level security;
alter table staff enable row level security;
alter table transactions enable row level security;
alter table app_settings enable row level security;
alter table admin_sessions enable row level security;

grant all privileges on table menu_items, inquiries, staff, transactions, app_settings, admin_sessions to service_role;
