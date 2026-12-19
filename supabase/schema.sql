create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  name text not null default '',
  phone text not null default '',
  role text not null default 'customer'
    check (role in ('customer', 'admin', 'superadmin')),
  blocked boolean not null default false,
  block_reason text not null default '',
  favorites jsonb not null default '[]'::jsonb,
  saved_ads jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.platform_state (
  id text primary key check (id = 'main'),
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.platform_state (id, state)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.platform_state enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.platform_state from anon, authenticated;
grant all on public.profiles to service_role;
grant all on public.platform_state to service_role;
