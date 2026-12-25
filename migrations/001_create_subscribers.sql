create table if not exists subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  unsubscribe_token text not null,
  status text not null default 'subscribed',
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint subscribers_email_key unique (email),
  constraint subscribers_unsubscribe_token_key unique (unsubscribe_token),
  constraint subscribers_status_check check (status in ('subscribed', 'unsubscribed'))
);

create index if not exists subscribers_status_idx on subscribers (status);
