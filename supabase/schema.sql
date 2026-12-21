
-- =========================================================
-- LEARNOVA.AI
-- BATCH 8 - PART 2
-- COMPLETE DATABASE FOUNDATION
-- =========================================================

create extension if not exists pgcrypto;

-- =========================================================
-- 1. COMMON UPDATED_AT FUNCTION
-- =========================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- 2. STUDENT PROFILES
-- Supabase Auth owns authentication credentials.
-- Profiles contain application-level student information.
-- =========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  phone text,
  preferred_language text not null default 'en',
  education_level text,
  target_exam text,
  role text not null default 'student'
    check (role in ('student', 'admin', 'content_manager')),
  account_status text not null default 'active'
    check (account_status in ('active', 'suspended', 'deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 3. EXAMINATIONS
-- =========================================================

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  category text,
  conducting_body text,
  syllabus_url text,
  logo_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 4. SUBJECTS
-- =========================================================

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  icon text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exam_id, slug),
  unique (exam_id, name)
);

-- =========================================================
-- 5. CHAPTERS
-- =========================================================

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  name text not null,
  slug text not null,
  chapter_number integer,
  description text,
  difficulty text check (
    difficulty is null or difficulty in ('easy', 'medium', 'hard')
  ),
  estimated_minutes integer,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, slug),
  unique (subject_id, chapter_number)
);

-- =========================================================
-- 6. CHAPTER NOTES
-- =========================================================

create table if not exists public.chapter_notes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  title text not null,
  content text,
  content_format text not null default 'markdown'
    check (content_format in ('markdown', 'html', 'plain')),
  language text not null default 'en',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 7. CHAPTER FORMULAS
-- =========================================================

create table if not exists public.chapter_formulas (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  formula_name text not null,
  formula_text text not null,
  explanation text,
  example text,
  language text not null default 'en',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 8. VIDEOS
-- =========================================================

create table if not exists public.chapter_videos (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  title text not null,
  description text,
  video_url text not null,
  thumbnail_url text,
  duration_seconds integer,
  language text not null default 'en',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 9. QUESTION BANK
-- Keep practice questions and verified PYQs separate
-- through the question_type column.
-- =========================================================

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  exam_id uuid not null references public.exams(id) on delete cascade,
  question_text text not null,
  question_type text not null default 'practice'
    check (question_type in ('practice', 'pyq')),
  question_format text not null default 'mcq'
    check (question_format in ('mcq', 'multiple_select', 'numerical', 'subjective')),
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb,
  explanation text,
  difficulty text not null default 'medium'
    check (difficulty in ('easy', 'medium', 'hard')),
  marks numeric(7,2) not null default 4,
  negative_marks numeric(7,2) not null default 0,
  exam_year integer,
  source_name text,
  language text not null default 'en',
  is_verified boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 10. QUESTION TOPICS
-- =========================================================

create table if not exists public.question_topics (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  topic_name text not null,
  created_at timestamptz not null default now(),
  unique (question_id, topic_name)
);

-- =========================================================
-- 11. TEST SERIES
-- =========================================================

create table if not exists public.test_series (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  title text not null,
  description text,
  access_type text not null default 'free'
    check (access_type in ('free', 'paid', 'premium')),
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 12. MOCK TESTS
-- =========================================================

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  series_id uuid references public.test_series(id) on delete set null,
  exam_id uuid not null references public.exams(id) on delete cascade,
  title text not null,
  description text,
  duration_minutes integer not null default 60,
  total_marks numeric(9,2) not null default 0,
  total_questions integer not null default 0,
  instructions jsonb not null default '[]'::jsonb,
  access_type text not null default 'free'
    check (access_type in ('free', 'paid', 'premium')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 13. MOCK TEST QUESTIONS
-- =========================================================

create table if not exists public.mock_test_questions (
  id uuid primary key default gen_random_uuid(),
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  question_order integer not null,
  marks numeric(7,2) not null default 4,
  negative_marks numeric(7,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (mock_test_id, question_order),
  unique (mock_test_id, question_id)
);

-- =========================================================
-- 14. TEST ATTEMPTS
-- =========================================================

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  mock_test_id uuid not null references public.mock_tests(id) on delete restrict,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'submitted', 'auto_submitted', 'abandoned')),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  time_taken_seconds integer,
  total_marks numeric(9,2),
  marks_obtained numeric(9,2),
  correct_answers integer not null default 0,
  incorrect_answers integer not null default 0,
  unanswered integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 15. TEST ATTEMPT ANSWERS
-- =========================================================

create table if not exists public.test_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.test_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  selected_answer jsonb,
  is_correct boolean,
  marks_awarded numeric(7,2),
  is_marked_for_review boolean not null default false,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

-- =========================================================
-- 16. STUDENT CHAPTER PROGRESS
-- =========================================================

create table if not exists public.student_chapter_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  completion_percent numeric(5,2) not null default 0
    check (completion_percent between 0 and 100),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  last_accessed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, chapter_id)
);

-- =========================================================
-- 17. STUDY SESSIONS
-- =========================================================

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer not null default 0
    check (duration_seconds >= 0),
  activity_type text not null default 'learning'
    check (activity_type in ('learning', 'practice', 'revision', 'video', 'reading')),
  created_at timestamptz not null default now()
);

-- =========================================================
-- 18. STUDY PLANS
-- =========================================================

create table if not exists public.study_plans (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  target_date date,
  daily_target_minutes integer not null default 60,
  status text not null default 'active'
    check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 19. STUDY PLAN TASKS
-- =========================================================

create table if not exists public.study_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.study_plans(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  title text not null,
  scheduled_date date,
  estimated_minutes integer,
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 20. BOOKMARKS
-- =========================================================

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  resource_type text not null
    check (resource_type in ('chapter', 'note', 'formula', 'question', 'video')),
  resource_id uuid not null,
  created_at timestamptz not null default now(),
  unique (student_id, resource_type, resource_id)
);

-- =========================================================
-- 21. STUDENT QUESTION PERFORMANCE
-- =========================================================

create table if not exists public.student_question_performance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  attempts_count integer not null default 0,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  last_attempted_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (student_id, question_id)
);

-- =========================================================
-- 22. REVISION RECORDS
-- =========================================================

create table if not exists public.revision_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  revision_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 23. SUBSCRIPTION PLANS
-- =========================================================

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price_inr numeric(10,2) not null default 0
    check (price_inr >= 0),
  duration_days integer,
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 24. STUDENT SUBSCRIPTIONS
-- Payment verification must happen server-side.
-- =========================================================

create table if not exists public.student_subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'expired', 'cancelled', 'failed')),
  starts_at timestamptz,
  expires_at timestamptz,
  payment_provider text,
  provider_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 25. STUDENT NOTIFICATIONS
-- =========================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  notification_type text not null default 'general',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 26. ADMIN ACTIVITY LOG
-- =========================================================

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 27. INDEXES
-- =========================================================

create index if not exists idx_subjects_exam
  on public.subjects(exam_id);

create index if not exists idx_chapters_subject
  on public.chapters(subject_id);

create index if not exists idx_notes_chapter_published
  on public.chapter_notes(chapter_id, is_published);

create index if not exists idx_formulas_chapter_published
  on public.chapter_formulas(chapter_id, is_published);

create index if not exists idx_videos_chapter_published
  on public.chapter_videos(chapter_id, is_published);

create index if not exists idx_questions_chapter
  on public.questions(chapter_id);

create index if not exists idx_questions_exam_type
  on public.questions(exam_id, question_type);

create index if not exists idx_questions_published
  on public.questions(is_published, is_verified);

create index if not exists idx_mock_tests_exam
  on public.mock_tests(exam_id);

create index if not exists idx_mock_test_questions_test
  on public.mock_test_questions(mock_test_id);

create index if not exists idx_attempts_student
  on public.test_attempts(student_id, created_at desc);

create index if not exists idx_attempt_answers_attempt
  on public.test_attempt_answers(attempt_id);

create index if not exists idx_progress_student
  on public.student_chapter_progress(student_id);

create index if not exists idx_sessions_student_date
  on public.study_sessions(student_id, started_at desc);

create index if not exists idx_bookmarks_student
  on public.bookmarks(student_id);

create index if not exists idx_subscriptions_student
  on public.student_subscriptions(student_id);

create index if not exists idx_notifications_student
  on public.notifications(student_id, is_read);

-- =========================================================
-- 28. UPDATED_AT TRIGGERS
-- =========================================================

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'exams',
    'subjects',
    'chapters',
    'chapter_notes',
    'chapter_formulas',
    'chapter_videos',
    'questions',
    'test_series',
    'mock_tests',
    'test_attempts',
    'test_attempt_answers',
    'student_chapter_progress',
    'study_plans',
    'study_plan_tasks',
    'student_question_performance',
    'subscription_plans',
    'student_subscriptions'
  ]
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I',
      table_name
    );

    execute format(
      'create trigger set_updated_at
       before update on public.%I
       for each row execute function public.set_updated_at()',
      table_name
    );
  end loop;
end;
$$;

-- =========================================================
-- END OF PART 2 DATABASE SCHEMA
-- SECURITY POLICIES WILL BE ADDED IN PART 3.
-- =========================================================
