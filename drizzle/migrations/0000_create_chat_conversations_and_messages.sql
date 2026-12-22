create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index conversations_user_id_updated_at_idx on public.conversations (user_id, updated_at desc);

grant select, insert, update, delete on public.conversations to authenticated;
grant all on public.conversations to service_role;

alter table public.conversations enable row level security;

create policy "Owners manage their own conversations"
on public.conversations for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index messages_conversation_id_created_at_idx on public.messages (conversation_id, created_at);
create index messages_user_id_idx on public.messages (user_id);

grant select, insert, update, delete on public.messages to authenticated;
grant all on public.messages to service_role;

alter table public.messages enable row level security;

create policy "Owners manage their own messages"
on public.messages for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);