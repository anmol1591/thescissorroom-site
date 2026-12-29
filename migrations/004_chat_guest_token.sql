alter table chat_conversations add column if not exists guest_token text;

create unique index if not exists chat_conversations_guest_token_idx
  on chat_conversations (guest_token)
  where guest_token is not null;
