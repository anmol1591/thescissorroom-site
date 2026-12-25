create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  services text not null,
  visit_date text not null,
  visit_time text not null,
  notes text not null default '',
  emailed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists bookings_created_idx on bookings (created_at desc);
