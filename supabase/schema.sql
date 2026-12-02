-- Ascend · esquema de Supabase
-- Un coach, uno o más alumnos. El coach configura los casos; el alumno escribe su progreso.

create table if not exists public.coaches (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key references auth.users on delete cascade,
  coach_id uuid not null references public.coaches(user_id) on delete cascade,
  nickname text not null default '',
  username text unique not null,
  created_at timestamptz not null default now()
);

-- lo que el coach decide por caso
create table if not exists public.case_config (
  student_id uuid not null references public.students(id) on delete cascade,
  case_id text not null,
  unlocked boolean not null default false,
  opts text[] not null default '{}',
  note text not null default '',
  lv0 int not null default 0,
  updated_ms bigint not null default 0,
  primary key (student_id, case_id)
);

create table if not exists public.messages (
  student_id uuid primary key references public.students(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  focus text[] not null default '{}',
  updated_ms bigint not null default 0
);

-- lo que escribe el alumno
create table if not exists public.progress (
  student_id uuid not null references public.students(id) on delete cascade,
  case_id text not null,
  ch text, ca text,
  lv int not null default 0,
  due int,
  updated_ms bigint not null default 0,
  primary key (student_id, case_id)
);

create table if not exists public.attempts (
  student_id uuid not null references public.students(id) on delete cascade,
  at bigint not null,
  case_id text not null,
  d int not null,
  ms int not null,
  g text not null check (g in ('ok', 'rec', 'flu', 'err')),
  pk boolean not null default false,
  primary key (student_id, at)
);

create table if not exists public.student_prefs (
  student_id uuid primary key references public.students(id) on delete cascade,
  prefs jsonb not null default '{}',
  updated_ms bigint not null default 0
);

-- ¿el usuario actual es coach de este alumno?
create or replace function public.is_coach_of(sid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s where s.id = sid and s.coach_id = (select auth.uid()))
$$;

create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coaches c where c.user_id = (select auth.uid()))
$$;

-- El primer usuario que lo pide se vuelve el coach; después nadie más puede.
create or replace function public.claim_coach() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.coaches where user_id = auth.uid()) then return true; end if;
  if exists (select 1 from public.coaches) then return false; end if;
  insert into public.coaches (user_id) values (auth.uid());
  return true;
end $$;

-- Seguridad por filas
alter table public.coaches enable row level security;
alter table public.students enable row level security;
alter table public.case_config enable row level security;
alter table public.messages enable row level security;
alter table public.progress enable row level security;
alter table public.attempts enable row level security;
alter table public.student_prefs enable row level security;

create policy "coach se ve" on public.coaches for select to authenticated using (user_id = (select auth.uid()));

create policy "alumno o su coach leen" on public.students for select to authenticated using (id = (select auth.uid()) or coach_id = (select auth.uid()));
create policy "coach crea alumnos" on public.students for insert to authenticated with check (coach_id = (select auth.uid()) and public.is_coach());
create policy "coach edita alumnos" on public.students for update to authenticated using (coach_id = (select auth.uid())) with check (coach_id = (select auth.uid()));
create policy "coach borra alumnos" on public.students for delete to authenticated using (coach_id = (select auth.uid()));

create policy "leer config" on public.case_config for select to authenticated using (student_id = (select auth.uid()) or public.is_coach_of(student_id));
create policy "coach escribe config" on public.case_config for insert to authenticated with check (public.is_coach_of(student_id));
create policy "coach cambia config" on public.case_config for update to authenticated using (public.is_coach_of(student_id)) with check (public.is_coach_of(student_id));
create policy "coach borra config" on public.case_config for delete to authenticated using (public.is_coach_of(student_id));

create policy "leer mensaje" on public.messages for select to authenticated using (student_id = (select auth.uid()) or public.is_coach_of(student_id));
create policy "coach escribe mensaje" on public.messages for insert to authenticated with check (public.is_coach_of(student_id));
create policy "coach cambia mensaje" on public.messages for update to authenticated using (public.is_coach_of(student_id)) with check (public.is_coach_of(student_id));

create policy "leer progreso" on public.progress for select to authenticated using (student_id = (select auth.uid()) or public.is_coach_of(student_id));
create policy "alumno escribe progreso" on public.progress for insert to authenticated with check (student_id = (select auth.uid()));
create policy "alumno cambia progreso" on public.progress for update to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));
create policy "alumno borra progreso" on public.progress for delete to authenticated using (student_id = (select auth.uid()));

create policy "leer intentos" on public.attempts for select to authenticated using (student_id = (select auth.uid()) or public.is_coach_of(student_id));
create policy "alumno escribe intentos" on public.attempts for insert to authenticated with check (student_id = (select auth.uid()));
create policy "alumno cambia intentos" on public.attempts for update to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));
create policy "alumno borra intentos" on public.attempts for delete to authenticated using (student_id = (select auth.uid()));

create policy "leer prefs" on public.student_prefs for select to authenticated using (student_id = (select auth.uid()) or public.is_coach_of(student_id));
create policy "alumno escribe prefs" on public.student_prefs for insert to authenticated with check (student_id = (select auth.uid()));
create policy "alumno cambia prefs" on public.student_prefs for update to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));

-- Solo usuarios con sesión; nada para anónimos
revoke all on public.coaches, public.students, public.case_config, public.messages, public.progress, public.attempts, public.student_prefs from anon;
grant select, insert, update, delete on public.coaches, public.students, public.case_config, public.messages, public.progress, public.attempts, public.student_prefs to authenticated;
revoke execute on function public.claim_coach(), public.is_coach_of(uuid), public.is_coach() from anon, public;
grant execute on function public.claim_coach(), public.is_coach_of(uuid), public.is_coach() to authenticated;

create index if not exists attempts_case on public.attempts (student_id, case_id, at desc);

-- El coach puede cambiar la contraseña de su alumno (si la olvida)
create extension if not exists pgcrypto with schema extensions;
create or replace function public.set_student_password(sid uuid, pw text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_coach_of(sid) then return false; end if;
  if length(pw) < 6 then raise exception 'La contraseña debe tener al menos 6 caracteres'; end if;
  update auth.users set encrypted_password = extensions.crypt(pw, extensions.gen_salt('bf')), updated_at = now() where id = sid;
  return true;
end $$;
revoke execute on function public.set_student_password(uuid, text) from anon, public;
grant execute on function public.set_student_password(uuid, text) to authenticated;
