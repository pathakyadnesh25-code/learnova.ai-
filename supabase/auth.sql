
-- =========================================================
-- LEARNOVA.AI
-- BATCH 8 - PART 4
-- SUPABASE AUTHENTICATION AND STUDENT PROFILES
-- Run AFTER schema.sql and security.sql
-- =========================================================

-- ---------------------------------------------------------
-- 1. PROFILE CREATION FUNCTION
--
-- Runs automatically whenever a new Supabase Auth user
-- is created.
--
-- IMPORTANT:
-- Never accept role or account_status from signup metadata.
-- Every new account is always a normal student.
-- ---------------------------------------------------------

create or replace function public.learnova_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    preferred_language,
    role,
    account_status
  )
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    'en',
    'student',
    'active'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- ---------------------------------------------------------
-- 2. SECURE FUNCTION PERMISSIONS
-- ---------------------------------------------------------

revoke all on function public.learnova_handle_new_user() from public;
revoke all on function public.learnova_handle_new_user() from anon;
revoke all on function public.learnova_handle_new_user() from authenticated;

-- ---------------------------------------------------------
-- 3. AUTOMATIC AUTH USER TRIGGER
-- ---------------------------------------------------------

drop trigger if exists learnova_on_auth_user_created
on auth.users;

create trigger learnova_on_auth_user_created
after insert on auth.users
for each row
execute function public.learnova_handle_new_user();

-- ---------------------------------------------------------
-- 4. BACKFILL PROFILES FOR EXISTING AUTH USERS
--
-- Safe to run even if there are no users yet.
-- Existing profiles are not overwritten.
-- ---------------------------------------------------------

insert into public.profiles (
  id,
  full_name,
  preferred_language,
  role,
  account_status
)
select
  u.id,
  nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
  'en',
  'student',
  'active'
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------
-- 5. PROFILE TABLE DEFAULTS
-- ---------------------------------------------------------

alter table public.profiles
  alter column preferred_language set default 'en';

alter table public.profiles
  alter column role set default 'student';

alter table public.profiles
  alter column account_status set default 'active';

-- ---------------------------------------------------------
-- 6. VALIDATE PREFERRED LANGUAGE
-- ---------------------------------------------------------

alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;

alter table public.profiles
  add constraint profiles_preferred_language_check
  check (preferred_language in ('en', 'hi'));

-- =========================================================
-- END OF LEARNOVA.AI AUTHENTICATION FOUNDATION
-- =========================================================
