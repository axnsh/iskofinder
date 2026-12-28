create table if not exists profiles (id uuid primary key references auth.users on delete cascade,
 nickname text not null check (char_length(nickname) between 3 and 20));
create table if not exists attempts (id bigint generated always as identity primary key,
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 mode text not null, subject text not null, score numeric not null, total int not null,
 created_at timestamptz not null default now());
alter table attempts drop constraint if exists attempts_check;
alter table attempts drop constraint if exists attempts_total_check;
alter table attempts alter column score type numeric;
alter table profiles enable row level security;
alter table attempts enable row level security;
drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for all to authenticated using (id=auth.uid()) with check (id=auth.uid());
drop policy if exists "read own" on attempts;
create policy "read own" on attempts for select to authenticated using (user_id=auth.uid());
drop policy if exists "add own" on attempts;
revoke insert on attempts from anon, authenticated;
revoke insert (mode,subject,score,total) on attempts from authenticated;
grant select on attempts to authenticated;
grant select, insert, update on profiles to authenticated;

-- answers live here; no grants or policies, so browsers cannot read the table
create table if not exists questions (id bigint generated always as identity primary key,
 subject text not null, pool text not null, q text not null, options jsonb not null,
 answer text not null, why text not null, hint text not null);
alter table questions enable row level security;
revoke all on questions from anon, authenticated;

create or replace function get_test(p_mode text, p_subject text)
returns table(id bigint, subject text, q text, options jsonb)
language sql security definer set search_path = public as $$
 select id, subject, q, (select jsonb_agg(o order by random()) from jsonb_array_elements(options) o)
 from questions where pool = p_mode and (p_mode='mock' or subject=p_subject)
 order by array_position(array['Math','Science','Language','Reading'], subject), random() $$;

create or replace function grade(p_mode text, p_subject text, p_picks jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; pts numeric; n int; right_n int; wrong_n int;
begin
 with t as (select *, p_picks->>(id::text) pick from questions where pool=p_mode and (p_mode='mock' or subject=p_subject))
 select count(*), count(*) filter (where pick=answer), count(*) filter (where pick<>answer),
  jsonb_agg(jsonb_build_object('id',id,'ok',coalesce(pick=answer,false),'blank',pick is null,
   'note', case when pick=answer then why else hint end) order by id)
 into n, right_n, wrong_n, r from t;
 if n=0 then raise exception 'no questions'; end if;
 pts := right_n - case when p_mode='mock' then 0.25*wrong_n else 0 end;
 if auth.uid() is not null then
  insert into attempts(user_id,mode,subject,score,total)
  values (auth.uid(), p_mode, case when p_mode='mock' then 'All' else p_subject end, pts, n);
 end if;
 return jsonb_build_object('points',pts,'right',right_n,'wrong',wrong_n,'total',n,'items',r);
end $$;

drop function if exists leaderboard();
create function leaderboard() returns table(nickname text, xp bigint)
language sql security definer set search_path = public as $$
 select p.nickname, (sum(greatest(b.best,0))*10)::bigint from (
  select user_id, max(score) best from attempts where created_at > now() - interval '7 days'
  group by user_id, mode, subject, (created_at at time zone 'Asia/Manila')::date) b
 join profiles p on p.id=b.user_id group by p.id, p.nickname order by 2 desc limit 10 $$;
grant execute on function get_test(text,text), grade(text,text,jsonb), leaderboard() to anon, authenticated;
