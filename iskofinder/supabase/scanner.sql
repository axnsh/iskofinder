create table if not exists suggestions (id bigint generated always as identity primary key,
 item_id text not null references items(id) on delete cascade,
 field text not null check (field in ('opens','closes','exam')),
 old_value date, new_value date not null, quote text not null, source text not null,
 status text not null default 'pending', created_at timestamptz not null default now(),
 unique (item_id, field, new_value));
alter table suggestions enable row level security;
drop policy if exists "admin suggestions" on suggestions;
create policy "admin suggestions" on suggestions for all to authenticated
 using (exists(select 1 from admins where user_id=auth.uid()))
 with check (exists(select 1 from admins where user_id=auth.uid()));
grant select, update on suggestions to authenticated;
grant select on items to service_role;
grant select, insert, update on suggestions to service_role;
