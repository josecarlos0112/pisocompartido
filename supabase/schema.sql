-- PisoCompartido · esquema Supabase (PostgreSQL)
-- Ejecutar en Supabase → SQL Editor → New query → Run

create table public.flats (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  flat_id uuid references public.flats(id) on delete cascade,
  user_id uuid references auth.users(id) default auth.uid(),
  display_name text not null,
  unique (flat_id, user_id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  flat_id uuid references public.flats(id) on delete cascade,
  description text not null,
  amount numeric(10,2) not null check (amount > 0),
  paid_by uuid references public.members(id) on delete cascade,
  split_between uuid[] default '{}',
  created_at timestamptz default now()
);

create table public.chores (
  id uuid primary key default gen_random_uuid(),
  flat_id uuid references public.flats(id) on delete cascade,
  title text not null,
  done_week int,            -- semana en la que se marcó hecha
  created_at timestamptz default now()
);

-- ===== Seguridad: Row Level Security =====
alter table public.flats    enable row level security;
alter table public.members  enable row level security;
alter table public.expenses enable row level security;
alter table public.chores   enable row level security;

-- ¿El usuario actual pertenece al piso?
create or replace function public.is_member(f uuid) returns boolean
language sql security definer stable as $$
  select exists (select 1 from public.members where flat_id = f and user_id = auth.uid());
$$;

-- Unirse a un piso por código (evita exponer todos los pisos)
create or replace function public.join_flat(code text, name text) returns uuid
language plpgsql security definer as $$
declare f uuid;
begin
  select id into f from public.flats where invite_code = upper(code);
  if f is null then raise exception 'Código no válido'; end if;
  insert into public.members(flat_id, user_id, display_name)
    values (f, auth.uid(), name) on conflict do nothing;
  return f;
end $$;

create policy flats_select on public.flats for select using (public.is_member(id) or created_by = auth.uid());
create policy flats_insert on public.flats for insert with check (auth.uid() is not null);

create policy members_select on public.members for select using (public.is_member(flat_id));
create policy members_insert on public.members for insert with check (user_id = auth.uid());

create policy expenses_all on public.expenses for all
  using (public.is_member(flat_id)) with check (public.is_member(flat_id));
create policy chores_all on public.chores for all
  using (public.is_member(flat_id)) with check (public.is_member(flat_id));

-- v0.3: cada usuario puede actualizar su nombre visible y salir de un piso
create policy members_update_own on public.members for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy members_delete_own on public.members for delete
  using (user_id = auth.uid());

-- v0.4: foto de perfil
alter table public.members add column if not exists avatar_url text;
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
  on conflict (id) do nothing;
create policy avatars_read on storage.objects for select using (bucket_id = 'avatars');
create policy avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- v0.5: eliminación de cuenta con anonimización
alter table public.members add column if not exists joined_at timestamptz default now();
alter table public.members add column if not exists left_at timestamptz;
alter table public.members drop constraint if exists members_user_id_fkey;
alter table public.members add constraint members_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;
alter table public.flats drop constraint if exists flats_created_by_fkey;
alter table public.flats add constraint flats_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

-- Borra la cuenta del usuario actual:
--  · pisos donde queda alguien: su plaza pasa a "#N" (excompañero N, por orden de entrada) y se conservan gastos y saldos
--  · pisos donde era el único: se eliminan
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); r record; pos int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  for r in select id, flat_id from public.members where user_id = uid loop
    if not exists (select 1 from public.members where flat_id = r.flat_id and user_id is not null and user_id <> uid) then
      delete from public.flats where id = r.flat_id;
    else
      select n into pos from (
        select id, row_number() over (order by joined_at, id) as n from public.members where flat_id = r.flat_id
      ) x where x.id = r.id;
      update public.members
        set display_name = '#' || pos, avatar_url = null, left_at = now(), user_id = null
        where id = r.id;
    end if;
  end loop;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
