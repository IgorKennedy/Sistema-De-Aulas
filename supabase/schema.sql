-- =====================================================================
-- Contrabaixo Studio — Schema PostgreSQL + RLS (Supabase)
-- Pode ser executado mais de uma vez com segurança (idempotente).
-- Cole no Supabase: SQL Editor → New query → Run.
-- =====================================================================
create extension if not exists "pgcrypto";

-- ---------- Tipos ----------
do $$ begin
  create type public.user_role as enum ('admin', 'student');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.invoice_status as enum ('pending', 'paid', 'overdue', 'canceled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.event_status as enum ('scheduled', 'completed', 'pending_reschedule', 'canceled_with_credit', 'canceled_no_credit', 'holiday');
exception when duplicate_object then null; end $$;

-- ---------- Tabelas ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'student',
  full_name text not null,
  email text not null unique,
  phone text,
  birth_date date,
  is_active boolean not null default true,
  manual_unlock boolean not null default false,
  lgpd_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guardians (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  relationship text not null,
  cpf text not null,
  phone text not null,
  email text not null,
  consent_accepted boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_title text not null,
  title text not null,
  summary text not null,
  exercises_text text not null,
  video_url text,
  pdf_label text,
  order_index int not null,
  completed_by_default boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  prompt text not null,
  options jsonb not null,
  correct_index int not null
);

create table if not exists public.schedule_items (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  scheduled_date date not null,
  scheduled_time text not null,
  status public.event_status not null default 'completed',
  rescheduled_to text,
  credit_generated boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.tuition_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10, 2) not null,
  due_date date not null,
  paid_at timestamptz,
  status public.invoice_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ---------- Índices nas chaves estrangeiras ----------
create index if not exists idx_guardians_student on public.guardians(student_id);
create index if not exists idx_questions_lesson on public.lesson_questions(lesson_id);
create index if not exists idx_schedule_student on public.schedule_items(student_id);
create index if not exists idx_schedule_lesson on public.schedule_items(lesson_id);
create index if not exists idx_tuition_student on public.tuition_records(student_id);

-- ---------- Funções ----------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

-- Mantém updated_at atualizado
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Cria o perfil automaticamente quando um usuário se cadastra no Supabase Auth.
-- Todo usuário nasce como 'student'. Promova o professor manualmente (veja LEIAME).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.guardians enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_questions enable row level security;
alter table public.schedule_items enable row level security;
alter table public.tuition_records enable row level security;

drop policy if exists "Admin full access on profiles" on public.profiles;
create policy "Admin full access on profiles"
  on public.profiles for all using (public.is_admin());

drop policy if exists "Student reads own profile" on public.profiles;
create policy "Student reads own profile"
  on public.profiles for select using (auth.uid() = id);

drop policy if exists "Admin full access on guardians" on public.guardians;
create policy "Admin full access on guardians"
  on public.guardians for all using (public.is_admin());

drop policy if exists "Student reads own guardian" on public.guardians;
create policy "Student reads own guardian"
  on public.guardians for select using (auth.uid() = student_id);

drop policy if exists "Authenticated reads lessons" on public.lessons;
create policy "Authenticated reads lessons"
  on public.lessons for select using (auth.uid() is not null);

drop policy if exists "Admin manages lessons" on public.lessons;
create policy "Admin manages lessons"
  on public.lessons for all using (public.is_admin());

drop policy if exists "Authenticated reads questions" on public.lesson_questions;
create policy "Authenticated reads questions"
  on public.lesson_questions for select using (auth.uid() is not null);

drop policy if exists "Admin manages questions" on public.lesson_questions;
create policy "Admin manages questions"
  on public.lesson_questions for all using (public.is_admin());

drop policy if exists "Admin manages schedule" on public.schedule_items;
create policy "Admin manages schedule"
  on public.schedule_items for all using (public.is_admin());

drop policy if exists "Student reads own schedule" on public.schedule_items;
create policy "Student reads own schedule"
  on public.schedule_items for select using (auth.uid() = student_id);

drop policy if exists "Admin manages tuition" on public.tuition_records;
create policy "Admin manages tuition"
  on public.tuition_records for all using (public.is_admin());

drop policy if exists "Student reads own tuition" on public.tuition_records;
create policy "Student reads own tuition"
  on public.tuition_records for select using (auth.uid() = student_id);
