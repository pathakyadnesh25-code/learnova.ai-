
-- =========================================================
-- LEARNOVA.AI
-- BATCH 8 - PART 3
-- ROW LEVEL SECURITY AND DATABASE PERMISSIONS
-- Run AFTER supabase/schema.sql
-- =========================================================

-- ---------------------------------------------------------
-- 1. HELPER FUNCTIONS FOR ADMIN AUTHORIZATION
-- ---------------------------------------------------------

create or replace function public.learnova_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
      and p.account_status = 'active'
  );
$$;

create or replace function public.learnova_is_content_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin', 'content_manager')
      and p.account_status = 'active'
  );
$$;

revoke all on function public.learnova_is_admin() from public;
revoke all on function public.learnova_is_content_manager() from public;

grant execute on function public.learnova_is_admin() to authenticated;
grant execute on function public.learnova_is_content_manager() to authenticated;

-- ---------------------------------------------------------
-- 2. PREVENT USERS FROM CHANGING PROTECTED PROFILE FIELDS
-- ---------------------------------------------------------

create or replace function public.learnova_protect_profile_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    if new.role is distinct from old.role then
      raise exception 'You cannot change your own role.';
    end if;

    if new.account_status is distinct from old.account_status then
      raise exception 'You cannot change your account status.';
    end if;

    if new.id is distinct from old.id then
      raise exception 'Profile ID cannot be changed.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_fields on public.profiles;

create trigger protect_profile_fields
before update on public.profiles
for each row
execute function public.learnova_protect_profile_fields();

-- ---------------------------------------------------------
-- 3. ENABLE RLS ON ALL APPLICATION TABLES
-- ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.chapter_notes enable row level security;
alter table public.chapter_formulas enable row level security;
alter table public.chapter_videos enable row level security;
alter table public.questions enable row level security;
alter table public.question_topics enable row level security;
alter table public.test_series enable row level security;
alter table public.mock_tests enable row level security;
alter table public.mock_test_questions enable row level security;
alter table public.test_attempts enable row level security;
alter table public.test_attempt_answers enable row level security;
alter table public.student_chapter_progress enable row level security;
alter table public.study_sessions enable row level security;
alter table public.study_plans enable row level security;
alter table public.study_plan_tasks enable row level security;
alter table public.bookmarks enable row level security;
alter table public.student_question_performance enable row level security;
alter table public.revision_records enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.student_subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_activity_logs enable row level security;

-- ---------------------------------------------------------
-- 4. REMOVE DEFAULT CLIENT TABLE PERMISSIONS
-- We will grant only the access needed below.
-- ---------------------------------------------------------

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------
-- 5. PUBLIC EXAMINATION CONTENT
-- ---------------------------------------------------------

grant select on public.exams to anon, authenticated;
grant select on public.subjects to anon, authenticated;
grant select on public.chapters to anon, authenticated;

drop policy if exists "Public can view active exams" on public.exams;

create policy "Public can view active exams"
on public.exams
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Public can view active subjects" on public.subjects;

create policy "Public can view active subjects"
on public.subjects
for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.exams e
    where e.id = exam_id
      and e.is_active = true
  )
);

drop policy if exists "Public can view active chapters" on public.chapters;

create policy "Public can view active chapters"
on public.chapters
for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1
    from public.subjects s
    join public.exams e on e.id = s.exam_id
    where s.id = subject_id
      and s.is_active = true
      and e.is_active = true
  )
);

-- ---------------------------------------------------------
-- 6. PUBLISHED LEARNING CONTENT
-- ---------------------------------------------------------

grant select on public.chapter_notes to anon, authenticated;
grant select on public.chapter_formulas to anon, authenticated;
grant select on public.chapter_videos to anon, authenticated;

drop policy if exists "Public can view published notes" on public.chapter_notes;

create policy "Public can view published notes"
on public.chapter_notes
for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.chapters c
    join public.subjects s on s.id = c.subject_id
    join public.exams e on e.id = s.exam_id
    where c.id = chapter_id
      and c.is_active = true
      and s.is_active = true
      and e.is_active = true
  )
);

drop policy if exists "Public can view published formulas" on public.chapter_formulas;

create policy "Public can view published formulas"
on public.chapter_formulas
for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.chapters c
    join public.subjects s on s.id = c.subject_id
    join public.exams e on e.id = s.exam_id
    where c.id = chapter_id
      and c.is_active = true
      and s.is_active = true
      and e.is_active = true
  )
);

drop policy if exists "Public can view published videos" on public.chapter_videos;

create policy "Public can view published videos"
on public.chapter_videos
for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.chapters c
    join public.subjects s on s.id = c.subject_id
    join public.exams e on e.id = s.exam_id
    where c.id = chapter_id
      and c.is_active = true
      and s.is_active = true
      and e.is_active = true
  )
);

-- ---------------------------------------------------------
-- 7. QUESTIONS
-- Correct answers are deliberately NOT granted to browsers.
-- Scoring and answer-key access will be server-side.
-- ---------------------------------------------------------

grant select (
  id,
  chapter_id,
  exam_id,
  question_text,
  question_type,
  question_format,
  options,
  explanation,
  difficulty,
  marks,
  negative_marks,
  exam_year,
  source_name,
  language,
  is_verified,
  is_published,
  created_at,
  updated_at
)
on public.questions to anon, authenticated;

drop policy if exists "Public can view published questions" on public.questions;

create policy "Public can view published questions"
on public.questions
for select
to anon, authenticated
using (
  is_published = true
  and (
    question_type = 'practice'
    or (question_type = 'pyq' and is_verified = true)
  )
  and exists (
    select 1
    from public.chapters c
    join public.subjects s on s.id = c.subject_id
    join public.exams e on e.id = s.exam_id
    where c.id = chapter_id
      and c.is_active = true
      and s.is_active = true
      and e.is_active = true
  )
);

-- Question topics are visible only when their question is published.

grant select on public.question_topics to anon, authenticated;

drop policy if exists "Public can view published question topics" on public.question_topics;

create policy "Public can view published question topics"
on public.question_topics
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.questions q
    where q.id = question_id
      and q.is_published = true
      and (
        q.question_type = 'practice'
        or (q.question_type = 'pyq' and q.is_verified = true)
      )
  )
);

-- ---------------------------------------------------------
-- 8. TEST SERIES AND MOCK TESTS
-- ---------------------------------------------------------

grant select on public.test_series to anon, authenticated;
grant select on public.mock_tests to anon, authenticated;
grant select on public.mock_test_questions to anon, authenticated;

drop policy if exists "Public can view published test series" on public.test_series;

create policy "Public can view published test series"
on public.test_series
for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.exams e
    where e.id = exam_id
      and e.is_active = true
  )
);

drop policy if exists "Public can view published mock tests" on public.mock_tests;

create policy "Public can view published mock tests"
on public.mock_tests
for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.exams e
    where e.id = exam_id
      and e.is_active = true
  )
);

drop policy if exists "Public can view published mock test questions" on public.mock_test_questions;

create policy "Public can view published mock test questions"
on public.mock_test_questions
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.mock_tests mt
    where mt.id = mock_test_id
      and mt.is_published = true
  )
);

-- ---------------------------------------------------------
-- 9. STUDENT PROFILES
-- ---------------------------------------------------------

grant select on public.profiles to authenticated;

grant update (
  full_name,
  username,
  avatar_url,
  phone,
  preferred_language,
  education_level,
  target_exam
)
on public.profiles to authenticated;

drop policy if exists "Students can view own profile" on public.profiles;

create policy "Students can view own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

drop policy if exists "Admins can view all profiles" on public.profiles;

create policy "Admins can view all profiles"
on public.profiles
for select
to authenticated
using (public.learnova_is_admin());

drop policy if exists "Students can update own profile" on public.profiles;

create policy "Students can update own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- ---------------------------------------------------------
-- 10. TEST ATTEMPTS
-- Students can view only their own attempts.
-- Creation, submission and grading will use secure backend
-- operations in later parts.
-- ---------------------------------------------------------

grant select on public.test_attempts to authenticated;

drop policy if exists "Students can view own test attempts" on public.test_attempts;

create policy "Students can view own test attempts"
on public.test_attempts
for select
to authenticated
using (student_id = (select auth.uid()));

drop policy if exists "Admins can view all test attempts" on public.test_attempts;

create policy "Admins can view all test attempts"
on public.test_attempts
for select
to authenticated
using (public.learnova_is_admin());

-- ---------------------------------------------------------
-- 11. TEST ATTEMPT ANSWERS
-- No direct student insert, update or delete.
-- Backend will securely save and grade answers.
-- ---------------------------------------------------------

grant select on public.test_attempt_answers to authenticated;

drop policy if exists "Students can view own attempt answers" on public.test_attempt_answers;

create policy "Students can view own attempt answers"
on public.test_attempt_answers
for select
to authenticated
using (
  exists (
    select 1
    from public.test_attempts a
    where a.id = attempt_id
      and a.student_id = (select auth.uid())
  )
);

drop policy if exists "Admins can view all attempt answers" on public.test_attempt_answers;

create policy "Admins can view all attempt answers"
on public.test_attempt_answers
for select
to authenticated
using (public.learnova_is_admin());

-- ---------------------------------------------------------
-- 12. STUDENT CHAPTER PROGRESS
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.student_chapter_progress to authenticated;

drop policy if exists "Students manage own chapter progress" on public.student_chapter_progress;

create policy "Students manage own chapter progress"
on public.student_chapter_progress
for all
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 13. STUDY SESSIONS
-- ---------------------------------------------------------

grant select, insert, update
on public.study_sessions to authenticated;

drop policy if exists "Students view own study sessions" on public.study_sessions;

create policy "Students view own study sessions"
on public.study_sessions
for select
to authenticated
using (student_id = (select auth.uid()));

drop policy if exists "Students create own study sessions" on public.study_sessions;

create policy "Students create own study sessions"
on public.study_sessions
for insert
to authenticated
with check (student_id = (select auth.uid()));

drop policy if exists "Students update own study sessions" on public.study_sessions;

create policy "Students update own study sessions"
on public.study_sessions
for update
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 14. STUDY PLANS
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.study_plans to authenticated;

drop policy if exists "Students manage own study plans" on public.study_plans;

create policy "Students manage own study plans"
on public.study_plans
for all
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 15. STUDY PLAN TASKS
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.study_plan_tasks to authenticated;

drop policy if exists "Students manage own study plan tasks" on public.study_plan_tasks;

create policy "Students manage own study plan tasks"
on public.study_plan_tasks
for all
to authenticated
using (
  exists (
    select 1
    from public.study_plans p
    where p.id = plan_id
      and p.student_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.study_plans p
    where p.id = plan_id
      and p.student_id = (select auth.uid())
  )
);

-- ---------------------------------------------------------
-- 16. BOOKMARKS
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.bookmarks to authenticated;

drop policy if exists "Students manage own bookmarks" on public.bookmarks;

create policy "Students manage own bookmarks"
on public.bookmarks
for all
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 17. QUESTION PERFORMANCE
-- Students can read their own performance.
-- Updates will be calculated by secure backend operations.
-- ---------------------------------------------------------

grant select on public.student_question_performance to authenticated;

drop policy if exists "Students view own question performance" on public.student_question_performance;

create policy "Students view own question performance"
on public.student_question_performance
for select
to authenticated
using (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 18. REVISION RECORDS
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.revision_records to authenticated;

drop policy if exists "Students manage own revision records" on public.revision_records;

create policy "Students manage own revision records"
on public.revision_records
for all
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 19. SUBSCRIPTION PLANS
-- Active plans are publicly visible.
-- ---------------------------------------------------------

grant select on public.subscription_plans to anon, authenticated;

drop policy if exists "Public can view active subscription plans" on public.subscription_plans;

create policy "Public can view active subscription plans"
on public.subscription_plans
for select
to anon, authenticated
using (is_active = true);

-- ---------------------------------------------------------
-- 20. STUDENT SUBSCRIPTIONS
-- Students can view their own subscription records only.
-- Payment and subscription changes are backend-only.
-- ---------------------------------------------------------

grant select on public.student_subscriptions to authenticated;

drop policy if exists "Students view own subscriptions" on public.student_subscriptions;

create policy "Students view own subscriptions"
on public.student_subscriptions
for select
to authenticated
using (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 21. NOTIFICATIONS
-- Students can view their own notifications and mark
-- them as read. They cannot create notifications.
-- ---------------------------------------------------------

grant select on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

drop policy if exists "Students view own notifications" on public.notifications;

create policy "Students view own notifications"
on public.notifications
for select
to authenticated
using (student_id = (select auth.uid()));

drop policy if exists "Students mark own notifications as read" on public.notifications;

create policy "Students mark own notifications as read"
on public.notifications
for update
to authenticated
using (student_id = (select auth.uid()))
with check (student_id = (select auth.uid()));

-- ---------------------------------------------------------
-- 22. ADMIN ACTIVITY LOGS
-- Only admins can read logs.
-- Log creation will be handled by secure backend operations.
-- ---------------------------------------------------------

grant select on public.admin_activity_logs to authenticated;

drop policy if exists "Admins view activity logs" on public.admin_activity_logs;

create policy "Admins view activity logs"
on public.admin_activity_logs
for select
to authenticated
using (public.learnova_is_admin());

-- ---------------------------------------------------------
-- 23. ADMIN CONTENT MANAGEMENT
-- Only admins and content managers can modify content.
-- ---------------------------------------------------------

drop policy if exists "Content managers manage exams" on public.exams;

create policy "Content managers manage exams"
on public.exams
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage subjects" on public.subjects;

create policy "Content managers manage subjects"
on public.subjects
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage chapters" on public.chapters;

create policy "Content managers manage chapters"
on public.chapters
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage notes" on public.chapter_notes;

create policy "Content managers manage notes"
on public.chapter_notes
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage formulas" on public.chapter_formulas;

create policy "Content managers manage formulas"
on public.chapter_formulas
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage videos" on public.chapter_videos;

create policy "Content managers manage videos"
on public.chapter_videos
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage questions" on public.questions;

create policy "Content managers manage questions"
on public.questions
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage question topics" on public.question_topics;

create policy "Content managers manage question topics"
on public.question_topics
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage test series" on public.test_series;

create policy "Content managers manage test series"
on public.test_series
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage mock tests" on public.mock_tests;

create policy "Content managers manage mock tests"
on public.mock_tests
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Content managers manage mock test questions" on public.mock_test_questions;

create policy "Content managers manage mock test questions"
on public.mock_test_questions
for all
to authenticated
using (public.learnova_is_content_manager())
with check (public.learnova_is_content_manager());

drop policy if exists "Admins manage subscription plans" on public.subscription_plans;

create policy "Admins manage subscription plans"
on public.subscription_plans
for all
to authenticated
using (public.learnova_is_admin())
with check (public.learnova_is_admin());

-- ---------------------------------------------------------
-- 24. ADMIN PROFILE VISIBILITY AND SECURITY
-- Admins can view profiles, but client-side role changes
-- remain blocked by the protected profile trigger.
-- ---------------------------------------------------------

-- ---------------------------------------------------------
-- 25. SECURITY DEFAULTS
-- Do not grant anon or authenticated access to sequences.
-- ---------------------------------------------------------

revoke all on all sequences in schema public from anon;
revoke all on all sequences in schema public from authenticated;

-- =========================================================
-- END OF LEARNOVA.AI SECURITY SETUP
-- =========================================================
