create table if not exists chat_conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references chat_conversations(id),
  sender text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint chat_messages_sender_check check (sender in ('guest', 'room'))
);

create index if not exists chat_messages_conversation_idx on chat_messages (conversation_id, created_at);
create index if not exists chat_conversations_updated_idx on chat_conversations (updated_at desc);
