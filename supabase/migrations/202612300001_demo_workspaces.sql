-- One fictional queue per Supabase Auth visitor. Demo roles share that queue.
begin;
create table public.aspdesk_demo_workspaces (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  tickets jsonb not null check (
    jsonb_typeof(tickets) = 'array'
    and jsonb_array_length(tickets) between 1 and 150
    and octet_length(tickets::text) <= 524288
  ),
  updated_at timestamptz not null default now()
);
alter table public.aspdesk_demo_workspaces enable row level security;
revoke all on public.aspdesk_demo_workspaces from public, anon, authenticated;
grant select, delete, insert(tickets), update(tickets)
  on public.aspdesk_demo_workspaces to authenticated;
create policy own_demo_queue on public.aspdesk_demo_workspaces
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create function public.aspdesk_touch_demo() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.aspdesk_touch_demo() from public, anon, authenticated;
create trigger touch_demo before update on public.aspdesk_demo_workspaces
  for each row execute function public.aspdesk_touch_demo();
commit;
